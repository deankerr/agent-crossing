import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import { Where } from "../components/Where.ts";
import type * as Cell from "../primitives/Cell.ts";
import * as World from "./World.ts";

type State = typeof World.World.Type;

/** The cell an entity is at, if it is at one. */
export const cellOf = (world: State, id: string) => {
  const entity = world.entities[id];

  return entity === undefined ? undefined : World.read(world, entity, Where);
};

/**
 * The id of every entity within some rings of a cell: none gives the cell
 * itself, one adds the eight around it, two the sixteen around those.
 */
export const within = (
  world: State,
  cell: typeof Cell.Cell.Type,
  rings: number
) =>
  Arr.filter(Record.keys(world.entities), (id) => {
    const here = cellOf(world, id);

    return (
      here !== undefined &&
      Math.abs(here.x - cell.x) <= rings &&
      Math.abs(here.y - cell.y) <= rings
    );
  });

/** The id of every entity at a cell. */
export const entitiesAt = (world: State, cell: typeof Cell.Cell.Type) =>
  within(world, cell, 0);
