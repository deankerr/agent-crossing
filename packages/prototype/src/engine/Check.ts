import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import type * as Cell from "../primitives/Cell.ts";
import * as Cast from "./Cast.ts";
import type * as Event from "./Event.ts";
import * as Space from "./Space.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

const none: readonly (typeof Cast.Ids.Type)[] = [{}];

/**
 * Something the world tests for itself when a cell has changed. The check is
 * run once for every way the entities at the cell can play its roles, and
 * says what happened: often nothing. It changes nothing itself. Each check
 * has a file of its own under `checks/`, and none is named here.
 */
export const make = <Parsed>(
  name: string,
  roles: Cast.Roles<Parsed>,
  run: (world: State, cast: Parsed) => readonly (typeof Event.Event.Type)[]
) => ({
  name,
  run: (world: State, cell: typeof Cell.Cell.Type) => {
    const here = Space.entitiesAt(world, cell);

    const casts = Arr.reduce(Record.keys(roles.fields), none, (partial, role) =>
      Arr.flatMap(partial, (ids) =>
        Arr.map(
          Arr.filter(here, (id) => !Arr.contains(Record.values(ids), id)),
          (id) => ({ ...ids, [role]: id })
        )
      )
    );

    return Arr.flatMap(casts, (ids) =>
      Option.match(Cast.parse(world, roles, ids), {
        onNone: () => [],
        onSome: (cast) => [{ cast: ids, events: run(world, cast) }],
      })
    );
  },
});
