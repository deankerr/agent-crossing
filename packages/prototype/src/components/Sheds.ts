import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** It drops what it holds when it is shaken. */
export const Sheds = Component.make("sheds", Schema.Literal(true));
