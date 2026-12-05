import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity that is a character: Luna, Fred. */
export const IsCharacter = Component.make("isCharacter", Schema.Literal(true));
