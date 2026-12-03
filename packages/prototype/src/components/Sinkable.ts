import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity that can be sunk: an apple, and not a character. */
export const Sinkable = Component.make("sinkable", Schema.Literal(true));
