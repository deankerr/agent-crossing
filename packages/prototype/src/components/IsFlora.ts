import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** A plant, which an axe can fell: a tree, a bush. */
export const IsFlora = Component.make("isFlora", Schema.Literal(true));
