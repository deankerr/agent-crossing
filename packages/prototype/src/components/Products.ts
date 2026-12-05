import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** What a plant drops when cut down, as prefabs: three apples. */
export const Products = Component.make("products", Schema.Array(Schema.String));
