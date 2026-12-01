import * as EventType from "@agent-crossing/mcp-events/EventType";
import * as EventText from "@agent-crossing/views/EventText";
import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as Walk from "@agent-crossing/world/Walk";
import * as Arr from "effect/Array";
import * as DateTime from "effect/DateTime";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as SchemaTransformation from "effect/SchemaTransformation";

type Time = typeof Event.Timestamp.Type;

type Id = typeof Entity.Id.Type;

/** What an arrival says: the cell the character arrived at, and that in words. */
export const Payload = Schema.Struct({
  cell: Cell.Cell.annotate({ description: "The cell arrived at." }),
  text: Schema.String.annotate({ description: "The arrival in words." }),
});

/**
 * A position in a character's arrivals: the time, in epoch milliseconds, of
 * the last arrival delivered, or of when delivery started if none has been.
 */
export const Cursor = Schema.String.check(Schema.isPattern(/^\d{1,15}$/u)).pipe(
  Schema.decodeTo(Schema.Int, SchemaTransformation.numberFromString)
);

const decodeCursor = Schema.decodeUnknownOption(Cursor);

/** The cursor at `at`. */
export const cursorAt = (at: Time) => `${at}`;

/** When a walk ends, and the cell it ends at. */
export interface Arrival {
  readonly at: Time;
  readonly cell: typeof Cell.Cell.Type;
}

const arrivalOf = (walk: typeof Walk.Walk.Type) =>
  ({
    at: Walk.arrivesAt(walk),
    cell: Walk.destination(walk),
  }) satisfies Arrival;

/** The arrival of a character, delivered; its cursor is its time. */
export const happened = (character: Id, { at, cell }: Arrival) =>
  EventType.happened({
    cursor: cursorAt(at),
    eventId: `${character}@${at}`,
    payload: {
      cell,
      text: EventText.arrived(cell),
    } satisfies typeof Payload.Type,
    timestamp: DateTime.formatIso(DateTime.makeUnsafe(at)),
  });

/** An arrival still to come, and how long to wait for it from now. */
export interface Due {
  readonly arrival: Arrival;
  readonly inMs: number;
}

/** What the stream does next: wait for an arrival, wait for nothing, or end. */
export type Next =
  | { readonly _tag: "Await"; readonly due: Option.Option<Due> }
  | { readonly _tag: "End" };

const awaiting = (due: Option.Option<Due>) =>
  ({ _tag: "Await", due }) satisfies Next;

const ended = { _tag: "End" } satisfies Next;

const LATE_BY_MS_AGAINST_CLOCK_SKEW = 250;

const isCharacter = (entity: typeof Entity.Entity.Type) =>
  Entity.components(entity).character === true;

/**
 * How a character's arrivals start, from the character as the World object
 * holds it once the stream listens, the cursor the subscriber gave, and
 * `now`. Its latest walk is the only arrival that can be recovered: it is
 * delivered at once when it ended after the cursor, and waited for while it
 * is under way. An unknown cursor starts from now and is truncated.
 */
export const opening = (
  character: Id,
  found: Option.Option<typeof Entity.Entity.Type>,
  given: Option.Option<string>,
  now: Time
) => {
  const parsed = Option.flatMap(given, decodeCursor);
  const truncated = Option.isSome(given) && Option.isNone(parsed);

  const present = Option.filter(found, isCharacter);

  const arrival = Option.flatMap(present, (entity) =>
    Option.map(Option.fromUndefinedOr(entity.walk), arrivalOf)
  );

  const caughtUp = Option.flatMap(parsed, (after) =>
    Option.map(
      Option.filter(arrival, ({ at }) => at > after && at <= now),
      (got) => ({ after, got })
    )
  );

  const next = Option.isNone(present)
    ? ended
    : awaiting(
        Option.map(
          Option.filter(arrival, ({ at }) => at > now),
          (ahead) => ({
            arrival: ahead,
            inMs: ahead.at - now + LATE_BY_MS_AGAINST_CLOCK_SKEW,
          })
        )
      );

  return {
    items: [
      EventType.started({
        cursor: cursorAt(
          Option.match(caughtUp, {
            onNone: () => now,
            onSome: ({ after }) => after,
          })
        ),
        truncated,
      }),
      ...Option.toArray(
        Option.map(caughtUp, ({ got }) => happened(character, got))
      ),
    ],
    next,
  };
};

const untouched = Result.failVoid;

const among = (entities: readonly (typeof Entity.Entity.Type)[], id: Id) =>
  Arr.findFirst(entities, (entity) => entity.id === id);

/**
 * What an event means for a character's next arrival: a walk sets it, to
 * wait the walk's own duration from when the event is received, so that a
 * clock that differs from the World object's cannot make it early; a move,
 * or a change that leaves it no character, clears it; its removal ends the
 * stream; any other event leaves it untouched.
 */
export const next = (character: Id, event: typeof Event.Event.Type) =>
  Event.Event.match(event, {
    EntitiesChanged: ({ entities }) =>
      Option.match(among(entities, character), {
        onNone: () => untouched,
        onSome: (entity) =>
          isCharacter(entity)
            ? untouched
            : Result.succeed(awaiting(Option.none())),
      }),
    EntitiesPlaced: () => untouched,
    EntitiesRemoved: ({ entities }) =>
      Option.isSome(among(entities, character))
        ? Result.succeed(ended)
        : untouched,
    EntityMoved: ({ entity }) =>
      entity.id === character
        ? Result.succeed(awaiting(Option.none()))
        : untouched,
    EntityShaken: () => untouched,
    EntityWalked: ({ entity }) =>
      entity.id === character
        ? Result.succeed(
            awaiting(
              Option.some({
                arrival: arrivalOf(entity.walk),
                inMs: Walk.duration(entity.walk),
              })
            )
          )
        : untouched,
  });
