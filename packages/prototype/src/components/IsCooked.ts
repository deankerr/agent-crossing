import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something that has been cooked. */
export const IsCooked = Component.make("isCooked", Schema.Literal(true));
