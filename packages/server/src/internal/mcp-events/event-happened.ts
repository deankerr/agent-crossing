import * as EventText from "@agent-crossing/views/EventText";
import * as Cell from "@agent-crossing/world/Cell";
import * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as Tool from "effect/ai/Tool";
import * as Arr from "effect/Array";
import * as DateTime from "effect/DateTime";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";
import * as Str from "effect/String";

import { WORLD_NAME } from "../../WorldObject.ts";

/** The one event type: something happened in the world. */
export const NAME = "event_happened";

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

/** How the event type is listed by `events/list`. */
export const descriptor = {
  delivery: ["push"],
  description:
    "Something happened in the world: entities were placed, changed, moved or removed. Each event says what happened in words and the rectangle it touched; ask view_map for that rectangle to see it. Give a region to hear only about events that touched it.",
  inputSchema: Tool.getJsonSchemaFromSchema(Arguments),
  name: NAME,
  payloadSchema: Tool.getJsonSchemaFromSchema(Payload),
};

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
