import * as Cell from "../primitives/Cell.ts";
import * as Component from "../primitives/Component.ts";

/** The cell an entity is at. An entity in an inventory has none. */
export const Where = Component.make(
  "where",
  Cell.Cell,
  (cell) => `at ${cell.x},${cell.y}`
);
