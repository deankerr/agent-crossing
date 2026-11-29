import * as EventType from "@agent-crossing/mcp-events/EventType";
import * as Clock from "effect/Clock";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Stream from "effect/Stream";

import * as History from "./internal/event-happened/history.ts";
import * as WorldClient from "./WorldClient.ts";
import { HEARTBEAT_INTERVAL } from "./WorldObject.ts";

/**
 * The world's one event type, `event_happened`: every event that happens in
 * the world, or only those that touched a region, resumed from a cursor that
 * names this world and a position in its history. Yield it from the Worker's
 * construction effect.
 */
export const eventType = Effect.map(WorldClient.WorldClient, (world) =>
  EventType.make({
    arguments: History.Arguments,
    description:
      "Something happened in the world: entities were placed, changed, moved or removed. Each event says what happened in words and the rectangle it touched; ask view_map for that rectangle to see it. Give a region to hear only about events that touched it.",
    heartbeat: HEARTBEAT_INTERVAL,
    name: "event_happened",
    payload: History.Payload,
    stream: (asked, from) =>
      Stream.unwrap(
        Effect.gen(function* () {
          const now = yield* Clock.currentTimeMillis;
          const after = Option.flatMap(from.cursor, History.position);

          const floor = Option.flatMap(after, () =>
            Option.map(from.maxAgeMs, (age) => now - age)
          );

          return world.resume({ after, floor }).pipe(
            Stream.mapAccum(
              () => 0,
              History.step({
                asked,
                gap: Option.isSome(from.cursor) && Option.isNone(after),
              })
            )
          );
        })
      ),
  })
);
