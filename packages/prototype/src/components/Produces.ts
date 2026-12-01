import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** What an entity makes, by prefab, how many at a time, and how many ticks it takes. */
export const Produces = Component.make(
  "produces",
  Schema.Struct({
    count: Schema.Finite,
    every: Schema.Finite,
    prefab: Schema.String,
  })
);
