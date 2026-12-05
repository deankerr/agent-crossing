import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity small enough to smash away: an apple, pebbles. */
export const IsSmall = Component.make("isSmall", Schema.Literal(true));
