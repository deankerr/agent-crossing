import * as Schema from "effect/Schema";

import * as Entity from "../primitives/Entity.ts";
import * as Schedule from "./Schedule.ts";

/**
 * The things an event can do to the world: set or remove a component, create
 * an entity, move one into or out of an inventory, and schedule an action. Nothing deletes an
 * entity. A new entity, and one that has left an inventory, is nowhere until
 * it is given a cell or put in an inventory.
 */
export const Change = Schema.Union([
  Schema.Struct({
    component: Schema.String,
    entity: Entity.Id,
    set: Schema.Unknown,
  }),
  Schema.Struct({ entity: Entity.Id, remove: Schema.String }),
  Schema.Struct({ create: Schema.String, entity: Entity.Id }),
  Schema.Struct({ entity: Entity.Id, into: Entity.Id }),
  Schema.Struct({ entity: Entity.Id, outOf: Entity.Id }),
  Schema.Struct({ schedule: Schedule.Entry }),
]);

/**
 * One sentence, and the changes it makes. The subject and objects are
 * carried as they were before the event, and `detail` is any words the
 * action adds to the end: "to 6,9". An event may change nothing.
 */
export const Event = Schema.Struct({
  changes: Schema.Array(Change),
  detail: Schema.optionalKey(Schema.String),
  objects: Schema.Array(Entity.Entity),
  subject: Schema.optionalKey(Entity.Entity),
  verb: Schema.String,
});

/** Everything one action did, in order, or why it did nothing. */
export const Outcome = Schema.Union([
  Schema.Struct({ events: Schema.Array(Event) }),
  Schema.Struct({ refused: Schema.String }),
]);
