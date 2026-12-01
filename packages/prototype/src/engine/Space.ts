import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import { Where } from "../components/Where.ts";
import * as Cell from "../primitives/Cell.ts";
import type * as Entity from "../primitives/Entity.ts";
import * as World from "./World.ts";

type State = typeof World.World.Type;

type Thing = typeof Entity.Entity.Type;

/** The cell an entity is at, if it is at one. */
export const cellOf = (world: State, entity: Thing) =>
  World.read(world, entity, Where);

/** Every entity at a cell. */
export const entitiesAt = (world: State, cell: typeof Cell.Cell.Type) =>
  Arr.filter(Record.values(world.entities), (entity) => {
    const here = cellOf(world, entity);

    return here !== undefined && Cell.equals(here, cell);
  });

/** The first empty cell beside an entity. */
export const freeCellBeside = (world: State, entity: Thing) => {
  const from = cellOf(world, entity);

  return from === undefined
    ? undefined
    : Option.getOrUndefined(
        Arr.findFirst(
          Cell.beside(from),
          (cell) => entitiesAt(world, cell).length === 0
        )
      );
};

/** Whether one entity is within a cell of another. */
export const reaches = (world: State, from: Thing, to: Thing) => {
  const a = cellOf(world, from);
  const b = cellOf(world, to);

  return a !== undefined && b !== undefined && Cell.touches(a, b);
};
