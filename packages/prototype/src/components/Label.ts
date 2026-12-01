import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** The noun an entity is read as: "apple tree", "Luna". */
export const Label = Component.make("label", Schema.String);
