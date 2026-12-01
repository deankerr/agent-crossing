import type * as Model from "@agent-crossing/definitions/Model";
import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import * as Walk from "@agent-crossing/world/Walk";
import type * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as HashMap from "effect/HashMap";
import * as Option from "effect/Option";
import * as Result from "effect/Result";

import { cellNoise, unitOf } from "./hash.ts";
import { standingSurface } from "./layout.ts";
import { paintedModelOf } from "./model-geometry.ts";
import type { PaintedModel } from "./model-geometry.ts";

type Id = typeof Entity.Id.Type;

/** A point in the scene. */
interface Spot {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** A walk as the scene draws it: a spot for each cell of its path. */
interface Stride {
  readonly spots: readonly [Spot, ...Spot[]];
  readonly walk: typeof Walk.Walk.Type;
}

/** One entity as its model's instanced mesh draws it. */
export interface EntityInstance {
  readonly id: Id;
  readonly cell: typeof Cell.Cell.Type;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Radians about the vertical axis. */
  readonly heading: number;
  readonly scale: number;
  /** The entity's own brightness. */
  readonly shade: number;
  /** Its walk, when it has one; `x`, `y` and `z` are where the walk ends. */
  readonly stride: Option.Option<Stride>;
  /** The entity drawn, for what changes with the clock beyond its walk. */
  readonly entity: typeof Entity.Entity.Type;
}

/** The entities drawn with one painted model. */
export interface ModelGroup {
  readonly model: PaintedModel;
  readonly instances: readonly EntityInstance[];
}

const CORNERS = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
] as const;

const COVER_ASIDE = 0.22;
const COVER_SHARING_SCALE = 0.65;
const LOOSE_ASIDE = 0.3;
const LOOSE_SHARING_SCALE = 0.8;
const NATURE_SCALE_MIN = 0.85;
const NATURE_SCALE_RANGE = 0.3;
const SHADE_MIN = 0.92;
const SHADE_RANGE = 0.16;
const FACING_SWAY = 0.5;
const QUARTER = Math.PI / 2;
const TURN = Math.PI * 2;

interface CellContents {
  floor: Option.Option<typeof Entity.Entity.Type>;
  liquid: Option.Option<typeof Entity.Entity.Type>;
  object: boolean;
  cover: boolean;
  readonly loose: Id[];
}

const contentsOf = (entities: Iterable<typeof Entity.Entity.Type>) => {
  const cells = new Map<typeof Cell.Key.Type, CellContents>();

  for (const entity of entities) {
    const key = Cell.key(entity.cell);

    const contents = cells.get(key) ?? {
      cover: false,
      floor: Option.none(),
      liquid: Option.none(),
      loose: [],
      object: false,
    };

    const { layer } = Entity.components(entity);

    if (layer === "floor") {
      contents.floor = Option.some(entity);
    } else if (layer === "liquid") {
      contents.liquid = Option.some(entity);
    } else if (layer === "object") {
      contents.object = true;
    } else if (layer === "cover") {
      contents.cover = true;
    } else {
      contents.loose.push(entity.id);
    }

    cells.set(key, contents);
  }

  for (const contents of cells.values()) {
    contents.loose.sort((a, b) => Entity.serial(a) - Entity.serial(b));
  }

  return cells;
};

interface Offset {
  readonly dx: number;
  readonly dz: number;
  readonly scale: number;
}

const centered: Offset = { dx: 0, dz: 0, scale: 1 };

const corner = (index: number, aside: number, scale: number) => {
  const [cx, cz] = CORNERS[index % CORNERS.length] ?? CORNERS[0];

  return { dx: cx * aside, dz: cz * aside, scale } satisfies Offset;
};

const offsetOf = (
  entity: typeof Entity.Entity.Type,
  contents: CellContents
) => {
  const { layer } = Entity.components(entity);
  const first = Math.floor(cellNoise(entity.cell.x, entity.cell.y) * 4);

  if (layer === "object") {
    return centered;
  }

  if (layer === "cover") {
    return contents.object
      ? corner(first, COVER_ASIDE, COVER_SHARING_SCALE)
      : centered;
  }

  const place = contents.loose.indexOf(entity.id);
  const sharing = contents.object || contents.cover;

  if (sharing) {
    return corner(first + 2 + place, LOOSE_ASIDE, LOOSE_SHARING_SCALE);
  }

  return contents.loose.length > 1
    ? corner(first + place, COVER_ASIDE, LOOSE_SHARING_SCALE)
    : centered;
};

const jitterOf = (id: Id, pose: typeof Model.Pose.Type) => {
  const heading = unitOf(id, 1);
  const size = unitOf(id, 2);

  switch (pose) {
    case "nature": {
      return {
        heading: heading * TURN,
        scale: NATURE_SCALE_MIN + size * NATURE_SCALE_RANGE,
      };
    }

    case "quarter": {
      return { heading: Math.floor(heading * 4) * QUARTER, scale: 1 };
    }

    case "facing": {
      return { heading: (heading - 0.5) * FACING_SWAY, scale: 1 };
    }

    case "fence":
    case "fixed": {
      return { heading: 0, scale: 1 };
    }

    default: {
      return pose satisfies never;
    }
  }
};

const neighborKey = (cell: typeof Cell.Cell.Type, dx: number, dy: number) =>
  `${cell.x + dx},${cell.y + dy}`;

const fenceHeading = (
  cell: typeof Cell.Cell.Type,
  fences: ReadonlySet<string>
) => {
  const eastWest =
    fences.has(neighborKey(cell, 1, 0)) || fences.has(neighborKey(cell, -1, 0));

  const northSouth =
    fences.has(neighborKey(cell, 0, 1)) || fences.has(neighborKey(cell, 0, -1));

  return northSouth && !eastWest ? QUARTER : 0;
};

const fenceCellsOf = (entities: Iterable<typeof Entity.Entity.Type>) => {
  const byPrefab = new Map<string, Set<string>>();

  for (const entity of entities) {
    if (Entity.components(entity).model.pose === "fence") {
      const cells = byPrefab.get(entity.prefab) ?? new Set<string>();
      cells.add(Cell.key(entity.cell));
      byPrefab.set(entity.prefab, cells);
    }
  }

  return byPrefab;
};

const noFences: ReadonlySet<string> = new Set();

const headingAlong = (from: Spot, to: Spot, otherwise: number) =>
  from.x === to.x && from.z === to.z
    ? otherwise
    : Math.atan2(to.x - from.x, to.z - from.z);

const strideOf = (
  walk: typeof Walk.Walk.Type,
  cells: ReadonlyMap<typeof Cell.Key.Type, CellContents>,
  end: Spot
) => {
  const last = walk.path.length - 1;

  const spots = Arr.map(walk.path, (cell, index) => {
    const contents = cells.get(Cell.key(cell));

    const surface =
      contents === undefined
        ? Option.none<number>()
        : standingSurface(contents.floor, contents.liquid);

    return index === last
      ? end
      : { x: cell.x, y: Option.getOrElse(surface, () => end.y), z: cell.y };
  });

  const stride: Stride = { spots, walk };

  return stride;
};

/**
 * Where an entity is drawn at `now`: along its walk, between the cell it has
 * reached and the next, facing the way it goes; at the end once it arrives,
 * facing the way it came.
 */
export const placeAt = (instance: EntityInstance, now: number) => {
  if (Option.isNone(instance.stride)) {
    return {
      heading: instance.heading,
      x: instance.x,
      y: instance.y,
      z: instance.z,
    };
  }

  const { spots, walk } = instance.stride.value;
  const last = spots.length - 1;
  const { fraction, reached } = Walk.progress(walk, now);
  const arrived = reached === last;
  const from = spots[arrived ? Math.max(0, last - 1) : reached] ?? spots[0];
  const to = spots[arrived ? last : reached + 1] ?? from;
  const along = arrived ? 1 : fraction;

  return {
    heading: headingAlong(from, to, instance.heading),
    x: from.x + (to.x - from.x) * along,
    y: from.y + (to.y - from.y) * along,
    z: from.z + (to.z - from.z) * along,
  };
};

/** When the last of the instances' walks ends, if any has one. */
export const lastArrival = (instances: readonly EntityInstance[]) => {
  const arrivals = Arr.getSomes(
    Arr.map(instances, ({ stride }) =>
      Option.map(stride, ({ walk }) => Walk.arrivesAt(walk))
    )
  );

  return arrivals.length === 0
    ? Option.none<number>()
    : Option.some(Math.max(...arrivals));
};

/**
 * How large an entity's fruit is drawn at `now`: its ripeness, or full size
 * for an entity that bears nothing.
 */
export const fruitSizeAt = (instance: EntityInstance, now: number) =>
  Option.getOrElse(Entity.ripeness(instance.entity, now), () => 1);

/** When the last of the instances' fruit is ripe again, if any was shaken. */
export const lastRipening = (instances: readonly EntityInstance[]) => {
  const ripenings = Arr.filterMap(instances, ({ entity }) => {
    const { bears, shakenAt } = Entity.components(entity);

    return bears === undefined || shakenAt === undefined
      ? Result.failVoid
      : Result.succeed(shakenAt + bears.regrowMs);
  });

  return ripenings.length === 0
    ? Option.none<number>()
    : Option.some(Math.max(...ripenings));
};

/**
 * Every entity but the floors and liquids, standing on its cell (at the top
 * of the liquid when there is one) and grouped by the painted model that
 * draws it. Entities on cells without a floor or liquid are left out.
 */
export const entityInstances = (world: Pick<World.World, "entities">) => {
  const entities = [...HashMap.values(world.entities)];
  const cells = contentsOf(entities);
  const fences = fenceCellsOf(entities);

  const groups = new Map<
    string,
    { model: PaintedModel; instances: EntityInstance[] }
  >();

  for (const entity of entities) {
    const contents = cells.get(Cell.key(entity.cell));

    const surface =
      contents === undefined ||
      Entity.isFloor(entity) ||
      Entity.isLiquid(entity)
        ? Option.none<number>()
        : standingSurface(contents.floor, contents.liquid);

    if (contents !== undefined && Option.isSome(surface)) {
      const model = paintedModelOf(entity);
      const offset = offsetOf(entity, contents);
      const jitter = jitterOf(entity.id, model.pose);

      const end: Spot = {
        x: entity.cell.x + offset.dx,
        y: surface.value,
        z: entity.cell.y + offset.dz,
      };

      const instance: EntityInstance = {
        ...end,
        cell: entity.cell,
        entity,
        heading:
          model.pose === "fence"
            ? fenceHeading(entity.cell, fences.get(entity.prefab) ?? noFences)
            : jitter.heading,
        id: entity.id,
        scale: jitter.scale * offset.scale,
        shade: SHADE_MIN + unitOf(entity.id, 3) * SHADE_RANGE,
        stride: Option.map(Option.fromUndefinedOr(entity.walk), (walk) =>
          strideOf(walk, cells, end)
        ),
      };

      const group = groups.get(model.key) ?? { instances: [], model };
      group.instances.push(instance);
      groups.set(model.key, group);
    }
  }

  const grouped: readonly ModelGroup[] = [...groups.values()];

  return grouped;
};
