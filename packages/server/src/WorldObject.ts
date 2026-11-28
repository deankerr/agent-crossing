import * as ReplyView from "@agent-crossing/views/ReplyView";
import * as View from "@agent-crossing/views/View";
import * as Command from "@agent-crossing/world/Command";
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
import * as Replay from "./internal/world-object/replay.ts";
import * as Storage from "./internal/world-object/storage.ts";
import {
  ResumeFrom,
  ResumeItem,
  StreamItem,
  Verdict,
} from "./internal/world-object/wire.ts";
import * as StreamFrame from "./StreamFrame.ts";

/** The one world every caller shares. */
export const WORLD_NAME = "world-6";

/** How often the World object's streams send a heartbeat. */
export const HEARTBEAT_INTERVAL = Duration.seconds(15);

const decodeCommand = Schema.decodeUnknownEffect(Command.Command);
const decodeView = Schema.decodeUnknownEffect(View.View);
const decodeResumeFrom = Schema.decodeUnknownEffect(ResumeFrom);

const encodeVerdict = Schema.encodeEffect(Verdict);
const encodeStreamItem = Schema.encodeEffect(StreamItem);
const encodeResumeItem = Schema.encodeEffect(ResumeItem);

const heartbeat = StreamItem.cases.Heartbeat.make({});

const framed = (frame: typeof StreamFrame.StreamFrame.Type) =>
  StreamItem.cases.Frame.make({ frame });

const beating = <A, B, E>(stream: Stream.Stream<A, E>, beat: B) =>
  Stream.merge(
    Stream.map(Stream.tick(HEARTBEAT_INTERVAL), () => beat),
    stream
  );

const resumeItemOf = ({ event, seq }: Storage.Happened) =>
  ResumeItem.cases.Happened.make({ event, seq });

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
          text: ReplyView.text(events, after),
        });
      })
    );

  return {
    act: (command: typeof Command.Command.Encoded) =>
      Effect.gen(function* () {
        const verdict = yield* commit(yield* decodeCommand(command));

        return yield* encodeVerdict(verdict);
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
    resume: (from: typeof ResumeFrom.Encoded) =>
      Stream.unwrap(
        Effect.gen(function* () {
          const { after, floor } = yield* Effect.orDie(decodeResumeFrom(from));

          // WARNING: subscribe, read the head and read the replay in one serialised step, or events are lost or repeated.
          const opened = yield* serialised(
            Effect.gen(function* () {
              const subscription = yield* PubSub.subscribe(live);

              const pending = yield* Option.match(after, {
                onNone: () => Effect.succeed(Arr.empty<Storage.Happened>()),
                onSome: (seq) =>
                  Effect.orDie(
                    Storage.latestAfter(storage, seq, Replay.REPLAY_MAX + 1)
                  ),
              });

              const start = Replay.start({
                after,
                floor,
                head: yield* Ref.get(head),
                stored: pending,
              });

              return { start, subscription };
            })
          );

          const started = ResumeItem.cases.Started.make({
            after: opened.start.after,
            truncated: opened.start.truncated,
          });

          const history = Stream.concat(
            Stream.fromIterable(Arr.map(opened.start.replay, resumeItemOf)),
            Stream.map(
              Stream.fromSubscription(opened.subscription),
              resumeItemOf
            )
          );

          return Stream.concat(
            Stream.succeed(started),
            beating(history, ResumeItem.cases.Heartbeat.make({}))
          ).pipe(
            Stream.mapEffect((item) => Effect.orDie(encodeResumeItem(item)))
          );
        })
      ),
    view: (view: typeof View.View.Encoded) =>
      Effect.gen(function* () {
        const asked = yield* decodeView(view);

        return View.text(
          asked,
          yield* Ref.get(world),
          yield* Storage.latest(storage, View.eventsNeeded(asked)),
          yield* Ref.get(head)
        );
      }).pipe(Effect.orDie),
  };
});

export default class WorldObject extends Rivet.DurableObject<WorldObject>()(
  "World",
  { main: import.meta.url },
  Effect.succeed(instance).pipe(Effect.provide(Cluster.Default))
) {}
