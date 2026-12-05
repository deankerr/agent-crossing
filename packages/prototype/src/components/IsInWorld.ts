import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/**
 * An entity that is part of the world. One without it is still known, with
 * the rest of its components as they were, and the standard reads skip it.
 */
export const IsInWorld = Component.make("isInWorld", Schema.Literal(true));
