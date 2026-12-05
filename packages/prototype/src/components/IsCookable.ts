import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something fire can cook: an apple. */
export const IsCookable = Component.make("isCookable", Schema.Literal(true));
