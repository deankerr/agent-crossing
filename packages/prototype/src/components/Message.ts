import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Words written on something, to be read: a sign. */
export const Message = Component.make("message", Schema.String);
