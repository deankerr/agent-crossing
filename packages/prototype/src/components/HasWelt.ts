import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** A welt on the head, where something heavy hit. */
export const HasWelt = Component.make("hasWelt", Schema.Literal(true));
