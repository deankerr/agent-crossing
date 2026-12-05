import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity that holds a sledgehammer, and so can smash. */
export const HasSledgehammer = Component.make(
  "hasSledgehammer",
  Schema.Literal(true)
);
