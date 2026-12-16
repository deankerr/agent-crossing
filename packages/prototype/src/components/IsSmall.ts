import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something small enough to be squashed: a mushroom. */
export const IsSmall = Component.make("isSmall", Schema.Literal(true));
