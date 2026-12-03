import * as Schema from "effect/Schema";

import * as Entity from "../primitives/Entity.ts";

/**
 * The things an event can do to the world: set a component, remove one, or
 * create an entity. Nothing deletes an entity: one whose cell is removed is
 * nowhere.
 */
export const Change = Schema.Union([
  Schema.Struct({
    component: Schema.String,
    entity: Entity.Id,
    set: Schema.Unknown,
  }),
  Schema.Struct({ entity: Entity.Id, remove: Schema.String }),
  Schema.Struct({ create: Schema.String, entity: Entity.Id }),
]);

/**
 * One thing that happened. The changes are the fact, and any view can show
 * them alone. The verb, with who did it and to what, says what sort of thing
 * it was, for a view that knows the verb. An event may change nothing.
 */
export const Event = Schema.Struct({
  changes: Schema.Array(Change),
  objects: Schema.Array(Entity.Id),
  subject: Entity.Id,
  verb: Schema.String,
});

/** What an action did, in order, or why it did nothing. */
export const Outcome = Schema.Union([
  Schema.Struct({ events: Schema.Array(Event) }),
  Schema.Struct({ refused: Schema.String }),
]);
