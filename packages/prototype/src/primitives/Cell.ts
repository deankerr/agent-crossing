import * as Schema from "effect/Schema";

/** One square of the world's grid. */
export const Cell = Schema.Struct({ x: Schema.Finite, y: Schema.Finite });

type Spot = typeof Cell.Type;

export const equals = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;

/** The four cells that share a side with a cell: west, east, north, south. */
export const beside = (cell: Spot) => [
  { x: cell.x - 1, y: cell.y },
  { x: cell.x + 1, y: cell.y },
  { x: cell.x, y: cell.y - 1 },
  { x: cell.x, y: cell.y + 1 },
];

/** Whether two cells are the same or touch, corners included. */
export const touches = (a: Spot, b: Spot) =>
  Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1;
