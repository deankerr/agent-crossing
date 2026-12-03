import * as Cell from "../primitives/Cell.ts";
import * as Component from "../primitives/Component.ts";

/** The cell an entity is at. An entity without one is nowhere in the world. */
export const Where = Component.make("where", Cell.Cell);
