import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity that sinks what can be sunk and shares its cell: water. */
export const Sinks = Component.make("sinks", Schema.Literal(true));
