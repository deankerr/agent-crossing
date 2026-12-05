import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Water, which sinks what shares its cell, unless it is a character. */
export const IsWater = Component.make("isWater", Schema.Literal(true));
