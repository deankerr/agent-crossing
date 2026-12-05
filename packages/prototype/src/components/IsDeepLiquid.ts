import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** A liquid deep enough that what enters it sinks. */
export const IsDeepLiquid = Component.make(
  "isDeepLiquid",
  Schema.Literal(true)
);
