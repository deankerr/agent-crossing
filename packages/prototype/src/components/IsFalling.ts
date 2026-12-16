import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/**
 * Something coming down into its cell that has not landed yet: what a felled
 * tree drops, or a log bouncing off a head.
 */
export const IsFalling = Component.make("isFalling", Schema.Literal(true));
