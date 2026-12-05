import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** An entity nothing can move into: a tree. */
export const IsObstacle = Component.make("isObstacle", Schema.Literal(true));
