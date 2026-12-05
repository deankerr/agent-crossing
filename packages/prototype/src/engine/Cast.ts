import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

import type * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";
import * as Space from "./Space.ts";
import * as World from "./World.ts";

type State = typeof World.World.Type;

/** Which entity plays each role, by id: `{ water: "water-4", sunk: "apple-16" }`. */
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
  world: State,
  roles: Schema.ConstraintDecoder<Parsed>,
  ids: typeof Ids.Type
) => Schema.decodeOption(roles)(Record.map(ids, (id) => World.view(world, id)));

/**
 * The roles of a cause or an effect: a schema of what each role asks for,
 * which can be asked for the names of its roles.
 */
export interface Roles<Parsed> extends Schema.ConstraintDecoder<Parsed> {
  readonly fields: Schema.Struct.Fields;
}

/**
 * Every way the entities at a cell can fill the roles the cast leaves
 * unnamed, each entity playing one role at most, and only the ways in which
 * every role fits: the full cast, by id and as the roles ask for them. With
 * no role left unnamed there is one way at most; with some, and no cell,
 * there is none.
 */
export const fill = <Parsed>(
  world: State,
  roles: Roles<Parsed>,
  ids: typeof Ids.Type,
  cell: typeof Cell.Cell.Type | undefined
) => {
  const here = cell === undefined ? [] : Space.entitiesAt(world, cell);

  const unnamed = Arr.filter(
    Record.keys(roles.fields),
    (name) => !Record.has(ids, name)
  );

  const casts = Arr.reduce(unnamed, [ids], (partial, name) =>
    Arr.flatMap(partial, (named) =>
      Arr.map(
        Arr.filter(here, (id) => !Arr.contains(Record.values(named), id)),
        (id) => ({ ...named, [name]: id })
      )
    )
  );

  return Arr.flatMap(casts, (named) =>
    Option.match(parse(world, roles, named), {
      onNone: () => [],
      onSome: (parsed) => [{ ids: named, parsed }],
    })
  );
};
