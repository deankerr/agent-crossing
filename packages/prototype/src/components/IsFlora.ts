import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** A plant, that can be cut down. */
export const IsFlora = Component.make("isFlora", Schema.Literal(true));
