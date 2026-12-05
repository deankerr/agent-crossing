import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity fixed in the ground, that can be dug up: a bush, a stump. */
export const IsRooted = Component.make("isRooted", Schema.Literal(true));
