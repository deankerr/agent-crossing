import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** One who carries an axe, and can chop. */
export const HasAxe = Component.make("hasAxe", Schema.Literal(true));
