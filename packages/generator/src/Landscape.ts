import type * as Components from "@agent-crossing/definitions/Components";
import * as Level from "@agent-crossing/definitions/Level";
import type * as Prefab from "@agent-crossing/definitions/Prefab";
import * as Prefabs from "@agent-crossing/prefabs/Prefabs";
import * as Cell from "@agent-crossing/world/Cell";
import * as Command from "@agent-crossing/world/Command";
import * as Entity from "@agent-crossing/world/Entity";
import * as Region from "@agent-crossing/world/Region";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Order from "effect/Order";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";

import type * as Biome from "./Biome.ts";
import * as Biomes from "./Biomes.ts";
import { pickWeighted, seededRandom } from "./internal/random.ts";
import type { SeededRandom } from "./internal/random.ts";

/** The fewest cells a side a landscape may have. */
export const MIN_SIZE = 8;

/** The most cells a side a landscape may have. */
export const MAX_SIZE = 256;

/** An entity before it has an id: a prefab, a cell and its own components. */
export interface NewEntity {
  readonly prefab: typeof Prefabs.Name.Type;
  readonly cell: typeof Cell.Cell.Type;
  readonly components: typeof Components.Components.Type;
}

/** What a landscape is made from: a seed, its size and its north-west corner. */
export interface Spec {
  readonly seed: number;
  readonly width: number;
  readonly height: number;
  readonly origin: typeof Cell.Cell.Type;
}

type Point = readonly [number, number];

const STEPS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

const DIAGONALS = [
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
] as const;

const smoothstep = (t: number) => t * t * (3 - 2 * t);

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

const valueNoise = (
  random: SeededRandom,
  width: number,
  height: number,
  spacing: number
) => {
  const columns = Math.ceil(width / spacing) + 2;
  const rows = Math.ceil(height / spacing) + 2;
  const lattice = Arr.makeBy(columns * rows, () => random.next());
  const shiftX = random.next() * spacing;
  const shiftY = random.next() * spacing;

  const latticeAt = (column: number, row: number) =>
    lattice[row * columns + column] ?? 0;

  return (x: number, y: number) => {
    const u = (x + shiftX) / spacing;
    const v = (y + shiftY) / spacing;
    const column = Math.floor(u);
    const row = Math.floor(v);
    const across = smoothstep(u - column);
    const down = smoothstep(v - row);

    return lerp(
      lerp(latticeAt(column, row), latticeAt(column + 1, row), across),
      lerp(latticeAt(column, row + 1), latticeAt(column + 1, row + 1), across),
      down
    );
  };
};

const field = (
  random: SeededRandom,
  width: number,
  height: number,
  spacing: number
) => {
  const broad = valueNoise(random, width, height, spacing);
  const fine = valueNoise(random, width, height, Math.max(2, spacing / 2.5));

  const raw = Arr.makeBy(width * height, (index) => {
    const x = index % width;
    const y = Math.floor(index / width);

    return 0.7 * broad(x, y) + 0.3 * fine(x, y);
  });

  const lowest = Math.min(...raw);
  const range = Math.max(...raw) - lowest || 1;

  return Arr.map(raw, (value) => (value - lowest) / range);
};

interface Plan {
  readonly random: SeededRandom;
  readonly width: number;
  readonly height: number;
  readonly centerX: number;
  readonly centerY: number;
  readonly clearing: number;
}

const indexOf = (plan: Plan, x: number, y: number) => y * plan.width + x;

const inside = (plan: Plan, x: number, y: number) =>
  x >= 0 && x < plan.width && y >= 0 && y < plan.height;

const fromCenter = (plan: Plan, x: number, y: number) =>
  Math.max(Math.abs(x - plan.centerX), Math.abs(y - plan.centerY));

const mayHoldWater = (plan: Plan, x: number, y: number) =>
  inside(plan, x, y) && fromCenter(plan, x, y) > plan.clearing + 1;

const growPond = (
  plan: Plan,
  water: Set<number>,
  source: Point,
  size: number
) => {
  const pond: Point[] = [source];
  water.add(indexOf(plan, ...source));

  for (
    let attempt = 0;
    pond.length < size && attempt < size * 40;
    attempt += 1
  ) {
    const [fromX, fromY] = pond[plan.random.integer(pond.length)] ?? source;
    const [dx, dy] = STEPS[plan.random.integer(STEPS.length)] ?? STEPS[0];
    const x = fromX + dx;
    const y = fromY + dy;

    if (
      x > 0 &&
      y > 0 &&
      x < plan.width - 1 &&
      y < plan.height - 1 &&
      mayHoldWater(plan, x, y) &&
      !water.has(indexOf(plan, x, y))
    ) {
      water.add(indexOf(plan, x, y));
      pond.push([x, y]);
    }
  }
};

const pondSources = (plan: Plan, elevation: readonly number[]) => {
  const area = plan.width * plan.height;
  const count = clamp(Math.round(area / 1400), 1, 10);
  const sources: Point[] = [];

  for (let pond = 0; pond < count; pond += 1) {
    let best = Option.none<Point>();

    for (let candidate = 0; candidate < 24; candidate += 1) {
      const x = 1 + plan.random.integer(Math.max(1, plan.width - 2));
      const y = 1 + plan.random.integer(Math.max(1, plan.height - 2));

      const spaced = Arr.every(
        sources,
        ([sx, sy]) =>
          Math.max(Math.abs(sx - x), Math.abs(sy - y)) >
          Math.min(plan.width, plan.height) / 4
      );

      const lower = Option.match(best, {
        onNone: () => true,
        onSome: ([bx, by]) =>
          (elevation[indexOf(plan, x, y)] ?? 1) <
          (elevation[indexOf(plan, bx, by)] ?? 1),
      });

      if (mayHoldWater(plan, x, y) && spaced && lower) {
        best = Option.some([x, y] as const);
      }
    }

    if (Option.isSome(best)) {
      sources.push(best.value);
    }
  }

  return sources;
};

const streamStep = (
  plan: Plan,
  elevation: readonly number[],
  heading: number,
  [x, y]: Point
) =>
  pickWeighted(
    plan.random,
    Arr.map(STEPS, ([dx, dy], direction) => {
      const next: Point = [x + dx, y + dy];
      const backward = direction === (heading + 2) % 4;
      const blocked = inside(plan, ...next) && !mayHoldWater(plan, ...next);

      const downhill =
        (elevation[indexOf(plan, ...next)] ?? 0) <
        (elevation[indexOf(plan, x, y)] ?? 0);

      const ahead = direction === heading ? 3 : 1.2;

      const weight = backward || blocked ? 0 : ahead * (downhill ? 1.5 : 1);

      return [next, weight] as const;
    }),
    [x + 1, y] satisfies Point
  );

const runStream = (
  plan: Plan,
  water: Set<number>,
  elevation: readonly number[],
  start: Point
) => {
  const [startX, startY] = start;

  const toEdge = [
    startY,
    plan.width - 1 - startX,
    plan.height - 1 - startY,
    startX,
  ];

  const heading = toEdge.indexOf(Math.min(...toEdge));
  let at = start;

  for (let step = 0; step < 4 * (plan.width + plan.height); step += 1) {
    if (!inside(plan, ...at)) {
      return;
    }

    if (mayHoldWater(plan, ...at)) {
      water.add(indexOf(plan, ...at));
    }

    at = streamStep(plan, elevation, heading, at);
  }
};

const levelOf = (elevation: number) =>
  clamp(Math.floor(elevation ** 1.15 * (Level.MAX + 0.99)), 0, Level.MAX);

const waterLevels = (plan: Plan, water: ReadonlySet<number>, raw: number[]) => {
  const seen = new Set<number>();

  for (const start of water) {
    if (!seen.has(start)) {
      const body = [start];
      seen.add(start);

      for (const index of body) {
        const x = index % plan.width;
        const y = Math.floor(index / plan.width);

        for (const [dx, dy] of STEPS) {
          const next = indexOf(plan, x + dx, y + dy);

          if (
            inside(plan, x + dx, y + dy) &&
            water.has(next) &&
            !seen.has(next)
          ) {
            seen.add(next);
            body.push(next);
          }
        }
      }

      const level = Math.max(
        0,
        Math.min(...Arr.map(body, (index) => raw[index] ?? 0)) - 1
      );

      for (const index of body) {
        raw[index] = level;
      }
    }
  }
};

const slopeLimit = (plan: Plan, levels: number[]) => {
  const relax = (x: number, y: number, dx: number, dy: number) => {
    if (inside(plan, x + dx, y + dy)) {
      const index = indexOf(plan, x, y);
      const limit = (levels[indexOf(plan, x + dx, y + dy)] ?? 0) + 1;
      levels[index] = Math.min(levels[index] ?? 0, limit);
    }
  };

  for (let y = 0; y < plan.height; y += 1) {
    for (let x = 0; x < plan.width; x += 1) {
      relax(x, y, -1, 0);
      relax(x, y, 0, -1);
    }
  }

  for (let y = plan.height - 1; y >= 0; y -= 1) {
    for (let x = plan.width - 1; x >= 0; x -= 1) {
      relax(x, y, 1, 0);
      relax(x, y, 0, 1);
    }
  }
};

const pathWeight = (open: boolean, closer: boolean) => {
  if (!open) {
    return 0;
  }

  return closer ? 4 : 0.6;
};

const pathStep = (
  plan: Plan,
  water: ReadonlySet<number>,
  path: ReadonlySet<number>,
  [targetX, targetY]: Point,
  [x, y]: Point
) =>
  pickWeighted(
    plan.random,
    Arr.map(STEPS, ([dx, dy]) => {
      const next: Point = [x + dx, y + dy];

      const closer =
        Math.abs(targetX - next[0]) + Math.abs(targetY - next[1]) <
        Math.abs(targetX - x) + Math.abs(targetY - y);

      const open =
        inside(plan, ...next) &&
        !water.has(indexOf(plan, ...next)) &&
        !path.has(indexOf(plan, ...next));

      return [next, pathWeight(open, closer)] as const;
    }),
    [x, y] satisfies Point
  );

const touches = (plan: Plan, cells: ReadonlySet<number>, [x, y]: Point) =>
  Arr.some(
    STEPS,
    ([dx, dy]) =>
      inside(plan, x + dx, y + dy) && cells.has(indexOf(plan, x + dx, y + dy))
  );

const layPath = (plan: Plan, water: ReadonlySet<number>, target: Point) => {
  const path = new Set<number>();
  let at: Point = [plan.centerX, plan.centerY];

  for (let step = 0; step < 2 * (plan.width + plan.height); step += 1) {
    if (touches(plan, water, at)) {
      return path;
    }

    path.add(indexOf(plan, ...at));
    at = pathStep(plan, water, path, target, at);
  }

  return path;
};

const isChoice = (grown: Prefab.Prefab | Biome.Choice): grown is Biome.Choice =>
  "options" in grown;

const picked = (random: SeededRandom, grown: Prefab.Prefab | Biome.Choice) =>
  isChoice(grown)
    ? Option.map(Arr.head(grown.options), ([first]) =>
        pickWeighted(random, grown.options, first)
      )
    : Option.some(grown);

const nameOf = Schema.decodeUnknownOption(Prefabs.Name);

const growthOn = (random: SeededRandom, biome: Biome.Biome) => {
  const roll = random.next();
  let sofar = 0;
  const found: Prefab.Prefab[] = [];

  for (const [grown, share] of biome.grows) {
    if (found.length === 0 && roll >= sofar && roll < sofar + share) {
      found.push(...Arr.fromOption(picked(random, grown)));
    }

    sofar += share;
  }

  for (const [grown, share] of biome.extras) {
    if (random.chance(share)) {
      found.push(...Arr.fromOption(picked(random, grown)));
    }
  }

  return found;
};

interface Relief {
  readonly plan: Plan;
  readonly water: ReadonlySet<number>;
  readonly path: ReadonlySet<number>;
  readonly elevation: readonly number[];
  readonly moisture: readonly number[];
  readonly patches: readonly number[];
  readonly levels: readonly number[];
}

const PINE_FOREST_LEVEL = 5;

const isLandAt = (relief: Relief, [x, y]: Point) =>
  inside(relief.plan, x, y) && !relief.water.has(indexOf(relief.plan, x, y));

const nearWater = (relief: Relief, [x, y]: Point) =>
  Arr.some(
    DIAGONALS,
    ([dx, dy]) =>
      inside(relief.plan, x + dx, y + dy) &&
      relief.water.has(indexOf(relief.plan, x + dx, y + dy))
  );

const landBiome = (relief: Relief, index: number) => {
  const wet = relief.moisture[index] ?? 0;

  if ((relief.elevation[index] ?? 0) > 0.85) {
    return Biomes.Stone;
  }

  if (wet > 0.56) {
    return (relief.levels[index] ?? 0) >= PINE_FOREST_LEVEL
      ? Biomes.PineForest
      : Biomes.Forest;
  }

  if (wet < 0.4) {
    return Biomes.Meadow;
  }

  return (relief.patches[index] ?? 0) > 0.85 ? Biomes.Dirt : Biomes.Grassland;
};

const biomeAt = (relief: Relief, at: Point, index: number) => {
  const { plan } = relief;
  let biome: Biome.Biome = landBiome(relief, index);

  if (relief.water.has(index)) {
    const shore = Arr.some(STEPS, ([dx, dy]) =>
      isLandAt(relief, [at[0] + dx, at[1] + dy])
    );

    biome = shore ? Biomes.Shore : Biomes.OpenWater;
  } else if (fromCenter(plan, ...at) <= plan.clearing) {
    biome = Biomes.Clearing;
  } else if (relief.path.has(index)) {
    biome = Biomes.Path;
  } else if (
    touches(plan, relief.water, at) ||
    (nearWater(relief, at) && plan.random.chance(0.5))
  ) {
    biome = Biomes.Sand;
  }

  return biome;
};

const newEntityIn = (
  cell: typeof Cell.Cell.Type,
  prefab: Prefab.Prefab,
  components: typeof Components.Components.Type
) =>
  Option.map(
    nameOf(prefab.name),
    (name) => ({ cell, components, prefab: name }) satisfies NewEntity
  );

const cellEntities = (
  random: SeededRandom,
  biome: Biome.Biome,
  cell: typeof Cell.Cell.Type,
  level: number
) => {
  const { liquid } = biome;

  const base =
    liquid === undefined
      ? [newEntityIn(cell, biome.floor, { level })]
      : [
          newEntityIn(cell, biome.floor, { level: level - 1 }),
          newEntityIn(cell, liquid, { level }),
        ];

  return Arr.getSomes([
    ...base,
    ...Arr.map(growthOn(random, biome), (prefab) =>
      newEntityIn(cell, prefab, {})
    ),
  ]);
};

/**
 * A landscape for the rectangle: rolling hills, ponds joined to the edge by
 * a stream, sandy shores, forests, meadows, rocky heights and a clear area of
 * land in the middle with a path towards the water. Each cell gets a floor,
 * then any liquid, then what grows there. Pure in the seed.
 */
export const entities = (spec: Spec) => {
  const { height, width } = spec;
  const random = seededRandom(spec.seed);
  const short = Math.min(width, height);

  const plan: Plan = {
    centerX: Math.floor(width / 2),
    centerY: Math.floor(height / 2),
    clearing: Math.max(1, Math.round(short / 12)),
    height,
    random,
    width,
  };

  const elevation = field(random, width, height, clamp(short / 3, 4, 28));
  const moisture = field(random, width, height, clamp(short / 3.5, 4, 20));
  const patches = field(random, width, height, 3);

  const water = new Set<number>();
  const sources = pondSources(plan, elevation);
  const pondArea = (width * height) / 32 / Math.max(1, sources.length);

  for (const source of sources) {
    growPond(
      plan,
      water,
      source,
      Math.max(3, Math.round(pondArea * (0.6 + random.next() * 0.8)))
    );
  }

  const firstSource = Arr.head(sources);

  if (short >= 20 && Option.isSome(firstSource)) {
    runStream(plan, water, elevation, firstSource.value);
  }

  const levels = Arr.map(elevation, levelOf);
  waterLevels(plan, water, levels);
  slopeLimit(plan, levels);

  const path = Option.match(firstSource, {
    onNone: () => new Set<number>(),
    onSome: (source) => layPath(plan, water, source),
  });

  const relief: Relief = {
    elevation,
    levels,
    moisture,
    patches,
    path,
    plan,
    water,
  };

  const placed: NewEntity[] = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const cell = Cell.at(spec.origin.x + x, spec.origin.y + y);

      if (Option.isSome(cell)) {
        const index = y * width + x;
        const biome = biomeAt(relief, [x, y], index);
        placed.push(
          ...cellEntities(random, biome, cell.value, levels[index] ?? 0)
        );
      }
    }
  }

  return placed;
};

const layerRank = (entity: NewEntity) => {
  const { layer } = Entity.components(entity);

  if (layer === "floor") {
    return 0;
  }

  return layer === "liquid" ? 1 : 2;
};

/**
 * The commands that lay the landscape on the world: clear the rectangle,
 * terrain included, then place its entities, floors first, then liquids,
 * then the rest, in batches the command allows.
 */
export const commands = (spec: Spec) => {
  const ordered = Arr.sortWith(entities(spec), layerRank, Order.Number);

  return [
    Command.ClearRegion.make({
      region: Region.sized(spec.origin, spec.width, spec.height),
      removing: Command.Clearing.cases.Terrain.make({}),
    }),
    ...Arr.filterMap(
      Arr.chunksOf(ordered, Command.PLACE_MAX_ENTITIES),
      (batch) =>
        Arr.isReadonlyArrayNonEmpty(batch)
          ? Result.succeed(Command.PlaceEntities.make({ entities: batch }))
          : Result.failVoid
    ),
  ];
};
