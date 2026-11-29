import * as Prefabs from "@agent-crossing/prefabs/Prefabs";
import * as Cell from "@agent-crossing/world/Cell";
import * as Command from "@agent-crossing/world/Command";
import * as Entity from "@agent-crossing/world/Entity";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import { built } from "./built.ts";
import type { Step } from "./built.ts";

type Name = typeof Prefabs.Name.Type;

type At = typeof Cell.Cell.Type;

interface Ground {
  readonly floor: Name;
  readonly liquid: Option.Option<Name>;
}

const COLUMNS = 8;

const GRASS: Ground = {
  floor: Prefabs.Terrain.Grass.name,
  liquid: Option.none(),
};

const WATER: Ground = {
  ...GRASS,
  liquid: Option.some(Prefabs.Terrain.Water.name),
};

const terrain = Record.values(Prefabs.Terrain);

const terrainNames = new Set<Name>(Arr.map(terrain, ({ name }) => name));

const things = Arr.filter(Prefabs.all, ({ name }) => !terrainNames.has(name));

const rowsFor = (count: number) => Math.ceil(count / COLUMNS);

const THINGS_ROW = 1 + 2 * rowsFor(terrain.length);

const WIDTH = 2 * COLUMNS + 1;

const HEIGHT = THINGS_ROW + 2 * rowsFor(things.length);

const cellAt = (x: number, y: number) =>
  Cell.Cell.make({ x: Cell.Coordinate.make(x), y: Cell.Coordinate.make(y) });

const slot = (index: number, firstRow: number) =>
  cellAt(1 + 2 * (index % COLUMNS), firstRow + 2 * Math.floor(index / COLUMNS));

const groundOfTerrain = (name: Name) =>
  Entity.prefabComponents(name).layer === "liquid"
    ? ({ ...GRASS, liquid: Option.some(name) } satisfies Ground)
    : ({ ...GRASS, floor: name } satisfies Ground);

const groundOfThing = (name: Name) =>
  Arr.contains(Entity.habitat(Entity.prefabComponents(name)), "land")
    ? GRASS
    : WATER;

const exhibitGround = new Map<string, Ground>([
  ...Arr.map(
    terrain,
    ({ name }, index) =>
      [Cell.key(slot(index, 1)), groundOfTerrain(name)] as const
  ),
  ...Arr.map(
    things,
    ({ name }, index) =>
      [Cell.key(slot(index, THINGS_ROW)), groundOfThing(name)] as const
  ),
]);

const cells = Arr.makeBy(WIDTH * HEIGHT, (index) =>
  cellAt(index % WIDTH, Math.floor(index / WIDTH))
);

const groundAt = (cell: At) => exhibitGround.get(Cell.key(cell)) ?? GRASS;

const floors = Arr.map(cells, (cell) => {
  const { floor, liquid } = groundAt(cell);

  return {
    cell,
    components: { level: Option.isSome(liquid) ? -1 : 0 },
    prefab: floor,
  };
});

const liquids = Arr.flatMap(cells, (cell) =>
  Arr.fromOption(
    Option.map(groundAt(cell).liquid, (liquid) => ({
      cell,
      components: { level: 0 },
      prefab: liquid,
    }))
  )
);

const steps: readonly Step[] = [
  {
    command: Command.PlaceEntities.make({
      entities: Arr.appendAll(floors, liquids),
    }),
    laying: "the gallery's terrain",
  },
  ...Arr.map(things, ({ name }, index) => ({
    command: Command.PlaceEntities.make({
      entities: [{ cell: slot(index, THINGS_ROW), prefab: name }],
    }),
    laying: `the prefab ${name}`,
  })),
];

/**
 * Every prefab on a flat grass floor. The terrain prefabs come first, a
 * strip of cells each laid with one, then every other prefab in the order of
 * `Prefabs.all`, one to a cell with a cell between them, over water when its
 * habitat is only water.
 */
export const galleryWorld = () => built(steps);
