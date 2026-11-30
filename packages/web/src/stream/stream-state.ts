import * as EventText from "@agent-crossing/views/EventText";
import type * as Cell from "@agent-crossing/world/Cell";
import * as Event from "@agent-crossing/world/Event";
import * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";

const HISTORY_LIMIT = 120;

/**
 * How the world reaches the page: `connecting` while a world is read,
 * `reconnecting` once the connection is lost, and `local` for a still world
 * built in the page.
 */
export type Connection = "connecting" | "live" | "local" | "reconnecting";

/** One line of the history log. */
export interface HistoryEntry {
  readonly key: string;
  readonly at: number;
  readonly kind: (typeof Event.Event.Type)["_tag"];
  readonly sentence: string;
  /** Where it happened, to look at when the entry is picked. */
  readonly cell: Option.Option<typeof Cell.Cell.Type>;
}

/** A complete world, as of the event numbered `cursor`. */
interface Shown {
  readonly world: World.World;
  readonly cursor: number;
  /** Counts the worlds read, so keys stay unique when one is read again. */
  readonly generation: number;
}

export interface StreamState {
  readonly connection: Connection;
  /** The last world read, with what happened since; kept on screen while another is read. */
  readonly shown: Option.Option<Shown>;
  /** Newest first. */
  readonly history: readonly HistoryEntry[];
}

export const initialStreamState = (connection: Connection) => {
  const state: StreamState = {
    connection,
    history: [],
    shown: Option.none(),
  };

  return state;
};

export const withConnection = (state: StreamState, connection: Connection) =>
  ({ ...state, connection }) satisfies StreamState;

const happened = (
  state: StreamState,
  shown: Shown,
  seq: number,
  event: typeof Event.Event.Type
) => {
  if (seq <= shown.cursor) {
    return state;
  }

  const entry: HistoryEntry = {
    at: event.at,
    cell: Arr.head(Event.cells(event)),
    key: `${shown.generation}:${seq}`,
    kind: event._tag,
    sentence: EventText.sentence(event),
  };

  const next: StreamState = {
    ...state,
    history: Arr.take(Arr.prepend(state.history, entry), HISTORY_LIMIT),
    shown: Option.some({
      ...shown,
      cursor: seq,
      world: World.apply(shown.world, event),
    }),
  };

  return next;
};

const nextGeneration = (shown: Option.Option<Shown>) =>
  Option.match(shown, {
    onNone: () => 0,
    onSome: ({ generation }) => generation + 1,
  });

/**
 * A whole world has been read, as of the event `cursor`. It replaces the
 * world on screen, which stayed shown while this one was read.
 */
export const arrived = (
  state: StreamState,
  world: World.World,
  cursor: number
) =>
  ({
    ...state,
    shown: Option.some({
      cursor,
      generation: nextGeneration(state.shown),
      world,
    }),
  }) satisfies StreamState;

/**
 * The event numbered `seq` happened. It applies to the shown world at once;
 * an event the world already includes, or one before any world, is ignored.
 */
export const received = (
  state: StreamState,
  seq: number,
  event: typeof Event.Event.Type
) =>
  Option.match(state.shown, {
    onNone: () => state,
    onSome: (shown) => happened(state, shown, seq, event),
  });

export type Status =
  | "connecting"
  | "reloading"
  | "live"
  | "local"
  | "reconnecting";

/** What the badge says, derived from the connection and the world shown. */
export const statusOf = (state: StreamState) => {
  if (state.connection === "connecting" && Option.isSome(state.shown)) {
    return "reloading" satisfies Status;
  }

  return state.connection satisfies Status;
};
