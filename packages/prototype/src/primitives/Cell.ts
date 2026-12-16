import * as Schema from "effect/Schema";

/** One square of the world's grid. */
export const Cell = Schema.Struct({ x: Schema.Finite, y: Schema.Finite });

type Spot = typeof Cell.Type;

export const equals = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;

/** Whether one cell is exactly one step north, south, east or west of another. */
export const isOneStep = (a: Spot, b: Spot) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

/** The four cells one step north, south, east and west of a cell. */
export const oneStepFrom = (cell: Spot) => [
  { x: cell.x, y: cell.y - 1 },
  { x: cell.x, y: cell.y + 1 },
  { x: cell.x + 1, y: cell.y },
  { x: cell.x - 1, y: cell.y },
];

/**
 * The eight cells around a cell, in reading order: the row above from west to
 * east, then west and east, then the row below from west to east.
 */
export const around = (cell: Spot) => [
  { x: cell.x - 1, y: cell.y - 1 },
  { x: cell.x, y: cell.y - 1 },
  { x: cell.x + 1, y: cell.y - 1 },
  { x: cell.x - 1, y: cell.y },
  { x: cell.x + 1, y: cell.y },
  { x: cell.x - 1, y: cell.y + 1 },
  { x: cell.x, y: cell.y + 1 },
  { x: cell.x + 1, y: cell.y + 1 },
];
