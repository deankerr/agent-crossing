import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something heavy enough to hurt what it lands on: a log. */
export const IsHeavy = Component.make("isHeavy", Schema.Literal(true));
