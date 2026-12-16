import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** One who carries a shovel, and can dig and fill. */
export const HasShovel = Component.make("hasShovel", Schema.Literal(true));
