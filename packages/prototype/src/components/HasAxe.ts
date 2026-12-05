import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity that holds an axe, and so can chop. */
export const HasAxe = Component.make("hasAxe", Schema.Literal(true));
