import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity that holds a shovel, and so can dig. */
export const HasShovel = Component.make("hasShovel", Schema.Literal(true));
