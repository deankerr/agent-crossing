import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";

/**
 * The ids of the entities something holds: a tree's apples. What it holds is
 * out of the world, and the relation is stored here, on the holder, alone.
 */
export const Holds = Component.make("holds", Schema.Array(Entity.Id));
