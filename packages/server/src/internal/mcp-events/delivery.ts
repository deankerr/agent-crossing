import type * as Event from "@agent-crossing/world/Event";
import * as Arr from "effect/Array";
import * as Duration from "effect/Duration";
import * as Option from "effect/Option";

import { HEARTBEAT_INTERVAL } from "../../WorldObject.ts";
import { ResumeItem } from "../world-object/wire.ts";
import * as EventHappened from "./event-happened.ts";
import * as Wire from "./wire.ts";

type Message = typeof Wire.StreamMessage.Type;

type Step = readonly [typeof Event.Seq.Type, readonly Message[]];

/**
 * What one `events/stream` request makes of each item of the world's resumed
 * history: from the position it has reached, the messages to send and the
 * position after them. Every event moves the position, delivered or not, so
 * heartbeats carry it past events the subscriber did not ask for. `gap` marks
 * the start as truncated when the cursor asked for was not one the world
 * could resume from.
 */
export const step = ({
  asked,
  gap,
  id,
}: {
  readonly asked: typeof EventHappened.Arguments.Type;
  readonly gap: boolean;
  readonly id: typeof Wire.Id.Type;
}) => {
  const _meta = Wire.meta(id);
  const wanted = EventHappened.matches(asked);

  return (position: typeof Event.Seq.Type, item: typeof ResumeItem.Type) => {
    const next: Step = ResumeItem.match(item, {
      Happened: ({ event, seq }) => {
        const cursor = EventHappened.cursor(seq);

        const delivered = wanted(event)
          ? EventHappened.payload(seq, event)
          : Option.none();

        const messages = Arr.map(
          Option.toArray(delivered),
          (data) =>
            ({
              jsonrpc: "2.0",
              method: "notifications/events/event",
              params: {
                _meta,
                cursor,
                data,
                eventId: cursor,
                name: EventHappened.NAME,
                timestamp: EventHappened.timestamp(event),
              },
            }) satisfies Message
        );

        return [seq, messages] satisfies Step;
      },
      Heartbeat: () =>
        [
          position,
          [
            {
              jsonrpc: "2.0",
              method: "notifications/events/heartbeat",
              params: { _meta, cursor: EventHappened.cursor(position) },
            },
          ],
        ] satisfies Step,
      Started: ({ after, truncated }) =>
        [
          after,
          [
            {
              jsonrpc: "2.0",
              method: "notifications/events/active",
              params: {
                _meta,
                cursor: EventHappened.cursor(after),
                heartbeatMs: Duration.toMillis(HEARTBEAT_INTERVAL),
                truncated: truncated || gap,
              },
            },
          ],
        ] satisfies Step,
    });

    return next;
  };
};

/** The result that closes the `events/stream` request `id`. */
export const closing = (id: typeof Wire.Id.Type) =>
  ({
    id,
    jsonrpc: "2.0",
    result: { _meta: Wire.meta(id), resultType: "complete" },
  }) satisfies Message;
