import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** What one entity is called, to tell it from others of its sort: "Luna". */
export const Name = Component.make("name", Schema.String);
