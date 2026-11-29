import * as ReplyView from "@agent-crossing/views/ReplyView";
import * as StreamFrame from "@agent-crossing/views/StreamFrame";
import * as View from "@agent-crossing/views/View";
import * as Command from "@agent-crossing/world/Command";
import * as Entity from "@agent-crossing/world/Entity";
import type * as Event from "@agent-crossing/world/Event";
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
import { LiveItem, StreamItem, Verdict } from "./internal/world-object/wire.ts";

/** The one world every caller shares. */
export const WORLD_NAME = "world-7";

/** How often the World object's streams send a heartbeat. */
export const HEARTBEAT_INTERVAL = Duration.seconds(15);

const decodeCommand = Schema.decodeUnknownEffect(Command.Command);
const decodeView = Schema.decodeUnknownEffect(View.View);
const decodeId = Schema.decodeUnknownEffect(Entity.Id);

const encodeVerdict = Schema.encodeEffect(Verdict);
const encodeStreamItem = Schema.encodeEffect(StreamItem);
const encodeLiveItem = Schema.encodeEffect(LiveItem);

const encodeFound = Schema.encodeEffect(Schema.OptionFromNullOr(Entity.Entity));

const heartbeat = StreamItem.cases.Heartbeat.make({});

const framed = (frame: typeof StreamFrame.StreamFrame.Type) =>
  StreamItem.cases.Frame.make({ frame });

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

        return Verdict.cases.Accepted.make({
          text: ReplyView.text(events, after, now),
        });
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
    follow: () =>
      Stream.unwrap(
        Effect.gen(function* () {
          // WARNING: subscribe and read the world in one serialised step, or events are lost or repeated.
          const opened = yield* serialised(
            Effect.all({
              cursor: Ref.get(head),
              subscription: PubSub.subscribe(live),
              world: Ref.get(world),
            })
          );

          const opening = Stream.fromIterable(
            Arr.map(StreamFrame.opening(opened.world, opened.cursor), framed)
          );

          const happenings = Stream.map(
            Stream.fromSubscription(opened.subscription),
            ({ event, seq }) =>
              framed(
                StreamFrame.StreamFrame.cases.Happened.make({ event, seq })
              )
          );

          return beating(Stream.concat(opening, happenings), heartbeat).pipe(
            Stream.mapEffect((item) => Effect.orDie(encodeStreamItem(item)))
          );
        })
      ),
    live: () =>
      Stream.unwrap(
        Effect.map(PubSub.subscribe(live), (subscription) =>
          Stream.concat(
            Stream.succeed(LiveItem.cases.Started.make({})),
            beating(
              Stream.map(
                Stream.fromSubscription(subscription),
                ({ event, seq }) => LiveItem.cases.Happened.make({ event, seq })
              ),
              LiveItem.cases.Heartbeat.make({})
            )
          ).pipe(Stream.mapEffect((item) => Effect.orDie(encodeLiveItem(item))))
        )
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
