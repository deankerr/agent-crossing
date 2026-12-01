import * as Cell from "../Cell.ts";
import * as Component from "../Component.ts";

/** The cell an entity is at. An entity in an inventory has none. */
export const Where = Component.make("where", Cell.Cell);
