import * as Schema from "effect/Schema";

import * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";

/**
 * Who issued a command: a system, with the entity it was running for, or a
 * stand-in for an outside caller.
 */
export const Issuer = Schema.Union([
  Schema.Struct({ entityId: Entity.Id, system: Schema.String }),
  Schema.Struct({ external: Schema.Literal("script") }),
]);

/**
 * What a caller or a system writes to ask for an action: the action it
 * names, the actor, a cell, who issued it, and the id of the event it
 * responds to, when it responds to one.
 */
export const Request = Schema.Struct({
  action: Schema.String,
  actorId: Entity.Id,
  cell: Cell.Cell,
  issuer: Issuer,
  respondsTo: Schema.optionalKey(Schema.Finite),
});

/** A request the simulation holds: the request, and the id it gave it. */
export const Command = Schema.Struct({ ...Request.fields, id: Schema.Finite });
