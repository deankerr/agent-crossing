import * as EventType from "@agent-crossing/mcp-events/EventType";
import * as Event from "@agent-crossing/world/Event";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as SchemaTransformation from "effect/SchemaTransformation";
import * as Stream from "effect/Stream";

import { FollowItem } from "./internal/world-object/wire.ts";
import * as WorldClient from "./WorldClient.ts";
import { HEARTBEAT_INTERVAL } from "./WorldObject.ts";

type Item = EventType.Item<typeof Event.Event.Type>;

const Cursor = Schema.String.check(Schema.isPattern(/^\d{1,15}$/u)).pipe(
  Schema.decodeTo(Event.Seq, SchemaTransformation.numberFromString)
);

const decodeCursor = Schema.decodeUnknownOption(Cursor);

const sent = (item: Item) => [item.cursor, [item]] as const;

const itemOf = (
  cursor: string,
  item: typeof FollowItem.Type,
  unknownCursor: boolean
) =>
  FollowItem.match(item, {
    Happened: ({ event, seq }) =>
      sent(
        EventType.happened({
          cursor: `${seq}`,
          eventId: `${seq}`,
          payload: event,
          timestamp: DateTime.formatIso(DateTime.makeUnsafe(event.at)),
        })
      ),
    Heartbeat: () => sent(EventType.heartbeat({ cursor })),
    Started: (started) =>
      sent(
        EventType.started({
          cursor: `${started.cursor}`,
          truncated: started.truncated || unknownCursor,
        })
      ),
  });

/**
 * The world's event type, `happened`: every event of the world's history, in
 * order. Its cursor is the event's sequence number; given one, a subscriber
 * is sent the events after it, or a start marked truncated when too many were
 * missed or the cursor names no event. Yield it from the Worker's
 * construction effect.
 */
export const eventType = Effect.map(WorldClient.WorldClient, (world) =>
  EventType.make({
    arguments: Schema.Record(Schema.String, Schema.Never),
    description:
      "Every event of the world's history, in order. Its cursor is the event's sequence number; resume with it to be sent every event you missed. A start marked truncated means too much was missed: read the world again, then follow on from the start's cursor.",
    heartbeat: HEARTBEAT_INTERVAL,
    name: "happened",
    payload: Event.Event,
    stream: (_asked, from) => {
      const given = Option.map(from.cursor, decodeCursor);
      const after = Option.flatten(given);
      const unknownCursor = Option.isSome(given) && Option.isNone(after);

      return world.follow(after).pipe(
        Stream.mapAccum(
          () => "",
          (cursor, item) => itemOf(cursor, item, unknownCursor)
        )
      );
    },
  })
);
