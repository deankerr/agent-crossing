import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Text on an entity that can be read: "Mind the water." */
export const Message = Component.make("message", Schema.String);
