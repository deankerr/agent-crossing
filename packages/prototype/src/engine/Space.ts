import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import { Where } from "../components/Where.ts";
import * as Cell from "../primitives/Cell.ts";
import * as World from "./World.ts";

type State = typeof World.World.Type;

/** The cell an entity is at, if it is at one. */
export const cellOf = (world: State, id: string) => {
  const entity = world.entities[id];

  return entity === undefined ? undefined : World.read(world, entity, Where);
};

/** The id of every entity at a cell. */
export const entitiesAt = (world: State, cell: typeof Cell.Cell.Type) =>
  Arr.filter(Record.keys(world.entities), (id) => {
    const here = cellOf(world, id);

    return here !== undefined && Cell.equals(here, cell);
  });
