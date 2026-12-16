import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The name of the prefab left in its cell when it is felled: a stump. */
export const FellsInto = Component.make("fellsInto", Schema.String);
