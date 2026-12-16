import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/** How many more hits something takes before it gives way. */
export const HitPoints = Component.make("hitPoints", Schema.Finite);
