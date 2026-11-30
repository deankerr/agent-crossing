import * as View from "@agent-crossing/views/View";
import * as WorldView from "@agent-crossing/views/WorldView";
import * as Command from "@agent-crossing/world/Command";
import * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as World from "@agent-crossing/world/World";
import * as Rivet from "@alchemy.run/rivet";
import * as Arr from "effect/Array";
import * as Clock from "effect/Clock";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as PubSub from "effect/PubSub";
import * as Ref from "effect/Ref";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Semaphore from "effect/Semaphore";
import * as Stream from "effect/Stream";

import * as Cluster from "./Cluster.ts";
import * as Storage from "./internal/world-object/storage.ts";
import { FollowItem, Verdict } from "./internal/world-object/wire.ts";

/** The one world every caller shares. */
export const WORLD_NAME = "world-7";

/** How often the World object's streams send a heartbeat. */
export const HEARTBEAT_INTERVAL = Duration.seconds(15);

const decodeCommand = Schema.decodeUnknownEffect(Command.Command);
const decodeView = Schema.decodeUnknownEffect(View.View);
const decodeId = Schema.decodeUnknownEffect(Entity.Id);

const encodeVerdict = Schema.encodeEffect(Verdict);
const encodeFollowItem = Schema.encodeEffect(FollowItem);
const encodeWorldView = Schema.encodeEffect(WorldView.WorldView);

const decodeAfter = Schema.decodeUnknownEffect(
  Schema.OptionFromNullOr(Event.Seq)
);

const encodeFound = Schema.encodeEffect(Schema.OptionFromNullOr(Entity.Entity));

const REPLAY_MAX_EVENTS = 1000;

const startOf = (
  after: Option.Option<typeof Event.Seq.Type>,
  head: typeof Event.Seq.Type
) =>
  Option.match(after, {
    onNone: () =>
      FollowItem.cases.Started.make({ cursor: head, truncated: false }),
    onSome: (seen) =>
      seen > head || head - seen > REPLAY_MAX_EVENTS
        ? FollowItem.cases.Started.make({ cursor: head, truncated: true })
        : FollowItem.cases.Started.make({ cursor: seen, truncated: false }),
  });

const beating = <A, B, E>(stream: Stream.Stream<A, E>, beat: B) =>
  Stream.merge(
    Stream.map(Stream.tick(HEARTBEAT_INTERVAL), () => beat),
    stream
  );

const instance = Effect.gen(function* () {
  const { storage } = yield* Rivet.DurableObjectState;

  const stored = yield* Storage.load(storage);

  const world = yield* Ref.make<World.World>(stored.world);
  const head = yield* Ref.make<typeof Event.Seq.Type>(stored.head);
  const live = yield* PubSub.unbounded<Storage.Happened>();
  const serialised = Semaphore.withPermits(yield* Semaphore.make(1), 1);

  yield* Effect.logInfo(
    `World awake: ${World.cellCount(stored.world)} cells, ${World.entityCount(stored.world)} entities, ${yield* Ref.get(head)} events.`
  );

  const commit = (command: typeof Command.Command.Type) =>
    serialised(
      Effect.gen(function* () {
        const now = yield* Clock.currentTimeMillis;
        const before = yield* Ref.get(world);
        const decision = Command.decide(before, command, now);

        if (Result.isFailure(decision)) {
          return Verdict.cases.Refused.make({ refusal: decision.failure });
        }

        const events = decision.success;
        const happened = yield* Storage.store(storage, events);

        const after = World.applyAll(before, events);

        yield* Ref.set(world, after);
        yield* Option.match(Arr.last(happened), {
          onNone: () => Effect.void,
          onSome: ({ seq }) => Ref.set(head, seq),
        });
        yield* PubSub.publishAll(live, happened);

        return Verdict.cases.Accepted.make({ events: happened });
      })
    );

  return {
    act: (command: typeof Command.Command.Encoded) =>
      Effect.gen(function* () {
        const verdict = yield* commit(yield* decodeCommand(command));

        return yield* encodeVerdict(verdict);
      }).pipe(Effect.orDie),
    entity: (id: typeof Entity.Id.Encoded) =>
      Effect.gen(function* () {
        const found = World.entity(yield* Ref.get(world), yield* decodeId(id));

        return yield* encodeFound(found);
      }).pipe(Effect.orDie),
    entities: () =>
      Effect.gen(function* () {
        const seen = yield* serialised(
          Effect.all({ cursor: Ref.get(head), world: Ref.get(world) })
        );

        return yield* encodeWorldView(WorldView.of(seen.world, seen.cursor));
      }).pipe(Effect.orDie),
    follow: (after: typeof Event.Seq.Encoded | null) =>
      Stream.unwrap(
        Effect.gen(function* () {
          const asked = yield* decodeAfter(after);

          // WARNING: subscribe and read the head in one serialised step, or events are lost or repeated.
          const opened = yield* serialised(
            Effect.all({
              head: Ref.get(head),
              subscription: PubSub.subscribe(live),
            })
          );

          const started = startOf(asked, opened.head);

          const missed = yield* Storage.between(
            storage,
            started.cursor,
            opened.head
          );

          const happenings = Stream.concat(
            Stream.fromIterable(missed),
            Stream.fromSubscription(opened.subscription)
          ).pipe(
            Stream.map(({ event, seq }) =>
              FollowItem.cases.Happened.make({ event, seq })
            )
          );

          return Stream.concat(
            Stream.succeed(started),
            beating(happenings, FollowItem.cases.Heartbeat.make({}))
          ).pipe(
            Stream.mapEffect((item) => Effect.orDie(encodeFollowItem(item)))
          );
        }).pipe(Effect.orDie)
      ),
    view: (view: typeof View.View.Encoded) =>
      Effect.gen(function* () {
        const asked = yield* decodeView(view);

        return View.text(
          asked,
          yield* Ref.get(world),
          yield* Storage.latest(storage, View.eventsNeeded(asked)),
          yield* Ref.get(head),
          yield* Clock.currentTimeMillis
        );
      }).pipe(Effect.orDie),
  };
});

export default class WorldObject extends Rivet.DurableObject<WorldObject>()(
  "World",
  { main: import.meta.url },
  Effect.succeed(instance).pipe(Effect.provide(Cluster.Default))
) {}
