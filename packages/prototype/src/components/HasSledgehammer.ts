import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** One who carries a sledgehammer, and can smash. */
export const HasSledgehammer = Component.make(
  "hasSledgehammer",
  Schema.Literal(true)
);
