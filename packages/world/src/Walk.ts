import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import * as Cell from "./Cell.ts";
import { Timestamp } from "./internal/timestamp.ts";

/**
 * A path an entity is moving along, origin first and destination last, with
 * when it began and how long each step takes.
 */
export const Walk = Schema.Struct({
  path: Schema.NonEmptyArray(Cell.Cell),
  startedAt: Timestamp,
  stepMs: Schema.Int.check(Schema.isGreaterThan(0)),
});

type Time = typeof Timestamp.Type;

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
