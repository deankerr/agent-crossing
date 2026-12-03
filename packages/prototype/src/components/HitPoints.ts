import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/**
 * How many more hits an entity can take. A prefab gives the full number, and
 * an entity that has been hit carries what it has left as its own.
 */
export const HitPoints = Component.make("hitPoints", Schema.Finite);
