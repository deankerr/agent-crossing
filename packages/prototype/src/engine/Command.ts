import * as Schema from "effect/Schema";

import * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";

/**
 * Who issued a command: a reaction, with the entity it was running for, or a
 * stand-in for an outside caller.
 */
export const Issuer = Schema.Union([
  Schema.Struct({ entityId: Entity.Id, reaction: Schema.String }),
  Schema.Struct({ external: Schema.Literal("script") }),
]);

/**
 * What a caller or a reaction writes to ask for an action: the action it
 * names, the actor and a cell.
 */
export const Request = Schema.Struct({
  action: Schema.String,
  actorId: Entity.Id,
  cell: Cell.Cell,
});

/**
 * A request the simulation holds: the request, the id it gave it, who issued
 * it, and the id of the event it responds to, when it responds to one.
 */
export const Command = Schema.Struct({
  ...Request.fields,
  id: Schema.Finite,
  issuer: Issuer,
  respondsTo: Schema.optionalKey(Schema.Finite),
});
