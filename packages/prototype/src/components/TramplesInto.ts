import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The prefab an entity becomes when a character shares its cell. */
export const TramplesInto = Component.make("tramplesInto", Schema.String);
