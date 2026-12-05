import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import { Where } from "../components/Where.ts";
import * as Cell from "../primitives/Cell.ts";
import * as World from "./World.ts";

/** The id of every entity in the world at a cell. */
export const entitiesAt = (
  world: typeof World.World.Type,
  cell: typeof Cell.Cell.Type
) =>
  Arr.filter(Record.keys(world.entities), (id) => {
    const entity = World.known(world, id);
    const here = World.read(world, entity, Where);

    return (
      World.isIn(world, entity) && here !== undefined && Cell.equals(here, cell)
    );
  });
