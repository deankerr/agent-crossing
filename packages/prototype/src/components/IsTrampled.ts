import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something that has been trampled. */
export const IsTrampled = Component.make("isTrampled", Schema.Literal(true));
