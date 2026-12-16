import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** A hole in the ground, which a shovel fills. */
export const IsHole = Component.make("isHole", Schema.Literal(true));
