import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/**
 * What an entity turns into when it comes down, as prefabs: what is left
 * where it stood, and what is scattered into the cells around it.
 */
export const Remains = Component.make(
  "remains",
  Schema.Struct({
    left: Schema.String,
    scattered: Schema.Array(Schema.String),
  })
);
