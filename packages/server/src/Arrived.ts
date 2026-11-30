import * as EventType from "@agent-crossing/mcp-events/EventType";
import type * as Entity from "@agent-crossing/world/Entity";
import * as Clock from "effect/Clock";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as FiberHandle from "effect/FiberHandle";
import * as Option from "effect/Option";
import * as Queue from "effect/Queue";
import * as Ref from "effect/Ref";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";

import * as Arrival from "./internal/arrived/arrival.ts";
import { FollowItem } from "./internal/world-object/wire.ts";
import * as WorldClient from "./WorldClient.ts";
import { HEARTBEAT_INTERVAL } from "./WorldObject.ts";

type Item = EventType.Item<typeof Arrival.Payload.Type>;

/**
 * One character's event type, `arrived`: sent once when the character's
 * walk ends. A newer walk, a move or the character's no longer being one
 * cancels the arrival still to come, and the character's removal ends the
 * stream. Given the cursor of the last arrival it saw, a subscriber is sent
 * the latest walk's arrival if it ended since. Its timer runs in this
 * stream, never in the World object. Yield it from the Worker's construction
 * effect.
 */
export const eventType = Effect.map(
  WorldClient.WorldClient,
  (world) => (character: typeof Entity.Id.Type) => {
    const arrivals = (from: EventType.From) =>
      Stream.callback<Item>((queue) =>
        Effect.gen(function* () {
          const cursor = yield* Ref.make("");
          const timer = yield* FiberHandle.make();

          const deliver = (items: readonly Item[]) =>
            Effect.forEach(
              items,
              (item) =>
                Effect.andThen(
                  Ref.set(cursor, item.cursor),
                  Queue.offer(queue, item)
                ),
              { discard: true }
            );

          const heartbeats = Stream.runForEach(
            Stream.tick(HEARTBEAT_INTERVAL),
            () =>
              Effect.flatMap(Ref.get(cursor), (at) =>
                Queue.offer(queue, EventType.heartbeat({ cursor: at }))
              )
          );

          const follow = (next: Arrival.Next) =>
            next._tag === "End"
              ? Effect.andThen(FiberHandle.clear(timer), Queue.end(queue))
              : Option.match(next.due, {
                  onNone: () => FiberHandle.clear(timer),
                  onSome: ({ arrival, inMs }) =>
                    FiberHandle.run(
                      timer,
                      Effect.andThen(
                        Effect.sleep(Duration.millis(Math.max(0, inMs))),
                        deliver([Arrival.happened(character, arrival)])
                      )
                    ),
                });

          // WARNING: read the character only once the World object is listening, or a walk can be missed.
          yield* Stream.runForEach(world.follow(Option.none()), (item) =>
            FollowItem.match(item, {
              Happened: ({ event }) =>
                Result.match(Arrival.next(character, event), {
                  onFailure: () => Effect.void,
                  onSuccess: follow,
                }),
              Heartbeat: () => Effect.void,
              Started: () =>
                Effect.gen(function* () {
                  const now = yield* Clock.currentTimeMillis;
                  const found = yield* world.entity(character);

                  const opened = Arrival.opening(
                    character,
                    found,
                    from.cursor,
                    now
                  );

                  yield* deliver(opened.items);
                  yield* Effect.forkScoped(heartbeats);
                  yield* follow(opened.next);
                }),
            })
          );

          yield* Queue.end(queue);
        })
      );

    return EventType.make({
      arguments: Schema.Record(Schema.String, Schema.Never),
      description:
        "You arrived: the walk you started has ended. Sent once for each walk that ends; a newer walk replaces the one before it. Each says the cell you arrived at and that in words. Its cursor is the time of the last arrival sent; resume with it to be sent your latest walk's arrival if it ended while you were away.",
      heartbeat: HEARTBEAT_INTERVAL,
      name: "arrived",
      payload: Arrival.Payload,
      stream: (_asked, from) => arrivals(from),
    });
  }
);
