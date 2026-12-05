import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import type * as Cell from "../primitives/Cell.ts";
import * as Cast from "./Cast.ts";
import type * as Send from "./Send.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

/** Where an action was aimed, and the data it came with. */
interface Aim {
  readonly cell: typeof Cell.Cell.Type | undefined;
  readonly data: typeof Send.Data.Type;
}

/**
 * How the world reacts to an action. A cause names the one action it reacts
 * to, holds what the entities involved must be, as roles, and gives the
 * effects that follow, in order. It never changes the world. Each cause has
 * a file of its own under `causes/`, and none is named here.
 */
export const make = <Parsed>(cause: {
  readonly name: string;
  readonly on: string;
  readonly roles: Cast.Roles<Parsed>;
  readonly run: (
    world: State,
    cast: Parsed,
    aim: Aim
  ) => readonly (typeof Send.OfEffect.Type)[];
}) => ({
  /**
   * Every cast the cause can be run with: the roles named, and every way
   * the entities at the cell fill the rest. Each is run once, with the world
   * as it is by then.
   */
  casts: (world: State, named: typeof Cast.Ids.Type, aim: Aim) =>
    Arr.map(Cast.fill(world, cause.roles, named, aim.cell), (cast) => ({
      ids: cast.ids,
      run: (now: State) => cause.run(now, cast.parsed, aim),
    })),

  name: cause.name,
  on: cause.on,

  /** The names of its roles. */
  roles: Record.keys(cause.roles.fields),
});
