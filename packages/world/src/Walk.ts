import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

import * as Cell from "./Cell.ts";
import { Timestamp } from "./internal/timestamp.ts";
import { shortestPath } from "./internal/walking.ts";

/** How long every step of every walk takes, in milliseconds. */
export const STEP_MS = 500;

/**
 * A path an entity is moving along, origin first and destination last, with
 * when it began and how long each step takes, which is `STEP_MS` for every
 * walk. Where the entity is at a moment is worked out from the clock, never
 * stored; its cell is where the walk ends. The path is found and checked
 * once, when the walk begins (see `begin`), and never again.
 */
export const Walk = Schema.Struct({
  path: Schema.NonEmptyArray(Cell.Cell),
  startedAt: Timestamp,
  stepMs: Schema.Int.check(Schema.isGreaterThan(0)),
});

type At = typeof Cell.Cell.Type;

type Time = typeof Timestamp.Type;

/**
 * Begins a walk from `from` to `to` at `startedAt`, or none when no path
 * leads there. The path is the shortest by steps to the four cells beside
 * each cell, entering only cells that are `open`; `from` need not be open.
 * It is found and checked once, here, when the walk begins, and never
 * again: a cell on it that later stops being open is still walked through.
 */
export const begin = (
  from: At,
  to: At,
  startedAt: Time,
  open: (cell: At) => boolean
) =>
  Option.map(
    shortestPath(from, to, open),
    (path) => ({ path, startedAt, stepMs: STEP_MS }) satisfies typeof Walk.Type
  );

/** How many steps the walk has: one fewer than its cells. */
export const steps = (walk: typeof Walk.Type) => walk.path.length - 1;

/** How long the whole walk takes, in milliseconds. */
export const duration = (walk: typeof Walk.Type) => steps(walk) * walk.stepMs;

/** When the walk ends. */
export const arrivesAt = (walk: typeof Walk.Type) =>
  walk.startedAt + duration(walk);

/** The cell the walk ends at. */
export const destination = (walk: typeof Walk.Type) =>
  Arr.lastNonEmpty(walk.path);

/**
 * How far along the walk is at `now`: the index in its path of the cell
 * reached, and the fraction of the step from there to the next cell, 0
 * once it has arrived.
 */
export const progress = (walk: typeof Walk.Type, now: Time) => {
  const elapsed = Math.max(0, now - walk.startedAt);
  const reached = Math.min(steps(walk), Math.floor(elapsed / walk.stepMs));

  const fraction =
    reached === steps(walk)
      ? 0
      : (elapsed - reached * walk.stepMs) / walk.stepMs;

  return { fraction, reached };
};

/** The steps still to take at `now`. */
export const stepsLeft = (walk: typeof Walk.Type, now: Time) =>
  steps(walk) - progress(walk, now).reached;
