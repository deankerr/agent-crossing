import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** A plant that is a tree, and leaves logs and a stump when cut down. */
export const IsTree = Component.make("isTree", Schema.Literal(true));
