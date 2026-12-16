import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The names of the prefabs that land around it when it is felled: logs. */
export const Yields = Component.make("yields", Schema.Array(Schema.String));
