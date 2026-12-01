import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The one character an entity is drawn as on a text map: `T` for an oak. */
export const Glyph = Component.make(
  "glyph",
  Schema.String.check(Schema.isPattern(/^[!-~]$/u))
);
