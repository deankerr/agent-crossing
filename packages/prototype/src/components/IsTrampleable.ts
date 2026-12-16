import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something a character tramples by walking onto it: a flower patch. */
export const IsTrampleable = Component.make(
  "isTrampleable",
  Schema.Literal(true)
);
