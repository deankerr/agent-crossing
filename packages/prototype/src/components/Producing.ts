import * as Schema from "effect/Schema";

import * as Component from "../primitives/Component.ts";

/**
 * When an entity began making its next lot, and the tick it is due. A copy of
 * what the schedule holds, kept on the entity so that anyone can work out how
 * far along it is without asking the schedule.
 */
export const Producing = Component.make(
  "producing",
  Schema.Struct({ due: Schema.Finite, since: Schema.Finite }),
  ({ due, since }, tick) =>
    `due to produce at tick ${due} (${Math.round(((tick - since) / (due - since)) * 100)}% of the way)`
);
