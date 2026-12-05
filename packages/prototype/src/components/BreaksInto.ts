import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The prefab an entity becomes under a sledgehammer: a rock, pebbles. */
export const BreaksInto = Component.make("breaksInto", Schema.String);
