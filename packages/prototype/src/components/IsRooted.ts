import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** Something rooted in the ground, which a shovel digs up: a tree, a stump. */
export const IsRooted = Component.make("isRooted", Schema.Literal(true));
