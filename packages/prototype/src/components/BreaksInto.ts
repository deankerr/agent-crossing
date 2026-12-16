import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The name of the prefab left in its cell when it is smashed: pebbles. */
export const BreaksInto = Component.make("breaksInto", Schema.String);
