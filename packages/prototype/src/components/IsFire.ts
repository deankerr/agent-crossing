import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something burning: a campfire. What arrives beside it is cooked. */
export const IsFire = Component.make("isFire", Schema.Literal(true));
