import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The name of the prefab an entity was made from: a label, and no more. */
export const PrefabName = Component.make("prefab", Schema.String);
