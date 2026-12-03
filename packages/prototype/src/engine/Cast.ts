import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

import * as Entity from "../primitives/Entity.ts";
import * as World from "./World.ts";

/** Which entity plays each role, by id: `{ sinker: "water-3", sunk: "apple-8" }`. */
export const Ids = Schema.Record(Schema.String, Entity.Id);

/**
 * A role: an entity with the components asked for, given as its id and
 * their values. An entity without them cannot play it.
 */
export const role = <const Fields extends Schema.Struct.Fields>(
  fields: Fields
) => Schema.Struct({ ...fields, id: Entity.Id });

/**
 * The entities named for each role, as the roles ask for them, if every one
 * of them fits its role.
 */
export const parse = <Parsed>(
  world: typeof World.World.Type,
  roles: Schema.ConstraintDecoder<Parsed>,
  ids: typeof Ids.Type
) => Schema.decodeOption(roles)(Record.map(ids, (id) => World.view(world, id)));

/**
 * The roles of an action or a check: a schema of what each role asks for,
 * which can be asked for the names of its roles.
 */
export interface Roles<Parsed> extends Schema.ConstraintDecoder<Parsed> {
  readonly fields: Schema.Struct.Fields;
}
