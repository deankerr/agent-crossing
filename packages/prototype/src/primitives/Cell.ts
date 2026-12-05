import * as Schema from "effect/Schema";

/** One square of the world's grid. */
export const Cell = Schema.Struct({ x: Schema.Finite, y: Schema.Finite });

type Spot = typeof Cell.Type;

export const equals = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;

/** Whether one cell is exactly one step north, south, east or west of another. */
export const isOneStep = (a: Spot, b: Spot) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
