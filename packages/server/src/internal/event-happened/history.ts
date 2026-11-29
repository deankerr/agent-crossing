import * as EventType from "@agent-crossing/mcp-events/EventType";
import * as EventText from "@agent-crossing/views/EventText";
import * as Cell from "@agent-crossing/world/Cell";
import * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as Arr from "effect/Array";
import * as DateTime from "effect/DateTime";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";
import * as Str from "effect/String";

import { WORLD_NAME } from "../../WorldObject.ts";
import { ResumeItem } from "../world-object/wire.ts";

/** What a subscriber may ask for: only the events that touched a region, or every event. */
export const Arguments = Schema.Struct({
  region: Schema.optionalKey(
    Region.Region.annotate({
      description:
        "Only events that touched at least one cell of this region. Without it, every event.",
    })
  ),
});

/**
 * What each delivered event says: a summary, not the whole event. Its
 * rectangle is not a `Region.Rect`, because an event may touch cells further
 * apart than a region may span.
 */
export const Payload = Schema.Struct({
  seq: Event.Seq.annotate({
    description: "The event's position in the world's history.",
  }),
  event: Schema.Literals(Record.keys(Event.Event.cases)).annotate({
    description: "What sort of event it is.",
  }),
  text: Schema.String.annotate({ description: "The event in words." }),
  region: Schema.TaggedStruct("Rect", {
    from: Cell.Cell,
    to: Cell.Cell,
  }).annotate({
    description:
      "The smallest rectangle holding every cell the event touched, to pass to view_map.",
  }),
});

/** The summary of an event, if it touched any cell, as every event does. */
export const payload = (
  seq: typeof Event.Seq.Type,
  event: typeof Event.Event.Type
) =>
  Option.map(
    Region.bounding(Event.cells(event)),
    (region) =>
      ({
        event: event._tag,
        region,
        seq,
        text: EventText.sentence(event),
      }) satisfies typeof Payload.Type
  );

/** Whether an event is one a subscriber asked for. */
export const matches = (asked: typeof Arguments.Type) => {
  if (asked.region === undefined) {
    return () => true;
  }

  const keys = new Set(Arr.map(Region.cells(asked.region), Cell.key));

  return (event: typeof Event.Event.Type) =>
    Arr.some(Event.cells(event), (cell) => keys.has(Cell.key(cell)));
};

const CURSOR_PREFIX = `${WORLD_NAME}:`;

/** The opaque cursor for the position after an event. */
export const cursor = (seq: typeof Event.Seq.Type) => `${CURSOR_PREFIX}${seq}`;

const decodeSeq = Schema.decodeUnknownOption(
  Schema.FiniteFromString.pipe(Schema.decodeTo(Event.Seq))
);

/** The position a cursor names, if it is one of this world's. */
export const position = (given: string) =>
  Str.startsWith(CURSOR_PREFIX)(given)
    ? decodeSeq(Str.slice(CURSOR_PREFIX.length)(given))
    : Option.none();

/** When an event happened, as ISO 8601 in UTC. */
export const timestamp = (event: typeof Event.Event.Type) =>
  DateTime.formatIso(DateTime.makeUnsafe(event.at));

type Item = EventType.Item<typeof Payload.Type>;

type Step = readonly [typeof Event.Seq.Type, readonly Item[]];

/**
 * What one subscription makes of each item of the world's resumed history:
 * from the position it has reached, the items to deliver and the position
 * after them. Every event moves the position, delivered or not, so
 * heartbeats carry it past events the subscriber did not ask for. `gap`
 * marks the start as truncated when the cursor asked for was not one the
 * world could resume from.
 */
export const step = ({
  asked,
  gap,
}: {
  readonly asked: typeof Arguments.Type;
  readonly gap: boolean;
}) => {
  const wanted = matches(asked);

  return (reached: typeof Event.Seq.Type, item: typeof ResumeItem.Type) => {
    const next: Step = ResumeItem.match(item, {
      Happened: ({ event, seq }) => {
        const after = cursor(seq);

        const delivered = wanted(event) ? payload(seq, event) : Option.none();

        const items = Arr.map(Option.toArray(delivered), (data) =>
          EventType.happened({
            cursor: after,
            eventId: after,
            payload: data,
            timestamp: timestamp(event),
          })
        );

        return [seq, items] satisfies Step;
      },
      Heartbeat: () =>
        [
          reached,
          [EventType.heartbeat({ cursor: cursor(reached) })],
        ] satisfies Step,
      Started: ({ after, truncated }) =>
        [
          after,
          [
            EventType.started({
              cursor: cursor(after),
              truncated: truncated || gap,
            }),
          ],
        ] satisfies Step,
    });

    return next;
  };
};
