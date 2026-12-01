import type * as Components from "@agent-crossing/definitions/Components";
import * as Level from "@agent-crossing/definitions/Level";
import * as Arr from "effect/Array";
import * as Equal from "effect/Equal";
import * as Option from "effect/Option";
import * as Result from "effect/Result";

import * as Cell from "../Cell.ts";
import type * as Command from "../Command.ts";
import * as Entity from "../Entity.ts";
import * as Event from "../Event.ts";
import * as Refusal from "../Refusal.ts";
import * as Region from "../Region.ts";
import * as Walk from "../Walk.ts";
import * as World from "../World.ts";
import { ensurePlaceable, misfitsIn } from "./placement.ts";
import { seededRandom } from "./random.ts";

type Present = typeof Entity.Entity.Type;

type NewEntity = Omit<Present, "id">;

type Id = typeof Entity.Id.Type;

type At = typeof Cell.Cell.Type;

type Happened = typeof Event.Event.Type;

type Bag = typeof Components.Components.Type;

type Prefab = Present["prefab"];

export interface Edit {
  readonly at: typeof Event.Timestamp.Type;
}

export interface Outcome {
  readonly dropped: readonly Present[];
  readonly events: readonly Happened[];
}

const outcome = (
  dropped: readonly Present[],
  events: readonly Happened[] = []
) => ({ dropped, events }) satisfies Outcome;

const removed = (edit: Edit, entities: readonly Present[]) =>
  Arr.map(Arr.chunksOf(entities, Event.MAX_ITEMS), (chunk) =>
    Event.Event.cases.EntitiesRemoved.make({ ...edit, entities: chunk })
  );

const spawned = (edit: Edit, entities: readonly Present[]) =>
  Arr.map(Arr.chunksOf(entities, Event.MAX_ITEMS), (chunk) =>
    Event.Event.cases.EntitiesPlaced.make({ ...edit, entities: chunk })
  );

const updated = (edit: Edit, entities: readonly Present[]) =>
  Arr.map(Arr.chunksOf(entities, Event.MAX_ITEMS), (chunk) =>
    Event.Event.cases.EntitiesChanged.make({ ...edit, entities: chunk })
  );

const entitiesIn = (world: World.World, cells: readonly At[]) =>
  Arr.flatMap(cells, (cell) => World.entitiesAt(world, cell));

const numbered = (world: World.World, fresh: readonly NewEntity[]) =>
  Arr.map(
    fresh,
    (entity, index) =>
      ({
        ...entity,
        id: Entity.idFor(world.spawned + index + 1),
      }) satisfies Present
  );

const fitsHere = (world: World.World, entity: Present) =>
  ensurePlaceable(world, entity.cell, Entity.components(entity));

const placedWhereFits = (
  world: World.World,
  edit: Edit,
  fresh: Iterable<NewEntity>
) => {
  let working = world;
  const placed: Present[] = [];

  for (const one of fresh) {
    const entity = nextEntity(working, one);

    if (Result.isSuccess(fitsHere(working, entity))) {
      working = counted(working, edit, entity);
      placed.push(entity);
    }
  }

  return outcome([], spawned(edit, placed));
};

const layFloors = (
  world: World.World,
  edit: Edit,
  { components = {}, prefab, region }: typeof Command.FillRegion.Type
) => {
  const laid: NewEntity[] = [];
  const replaced: Present[] = [];

  for (const cell of Region.cells(region)) {
    const current = World.floorAt(world, cell);

    if (Option.isSome(current)) {
      const before = current.value;

      const after: Present = {
        ...before,
        components: {
          ...before.components,
          ...components,
          level: components.level ?? Entity.level(before),
        },
        prefab,
      };

      if (!Equal.equals(after, before)) {
        replaced.push(after);
      }
    } else {
      laid.push({
        cell,
        components: { ...components, level: components.level ?? 0 },
        prefab,
      });
    }
  }

  return outcome(
    [],
    [...spawned(edit, numbered(world, laid)), ...updated(edit, replaced)]
  );
};

const pourLiquid = (
  world: World.World,
  edit: Edit,
  { components = {}, prefab, region }: typeof Command.FillRegion.Type
) => {
  const liquids: NewEntity[] = [];
  const beds: Present[] = [];

  for (const cell of Region.cells(region)) {
    const floor = World.floorAt(world, cell);

    if (
      Option.isSome(floor) &&
      Option.isNone(World.liquidAt(world, cell)) &&
      Entity.level(floor.value) > Level.MIN
    ) {
      const level = Entity.level(floor.value);
      liquids.push({ cell, components: { ...components, level }, prefab });
      beds.push({
        ...floor.value,
        components: { ...floor.value.components, level: level - 1 },
      });
    }
  }

  return outcome(
    [],
    [...spawned(edit, numbered(world, liquids)), ...updated(edit, beds)]
  );
};

export const fill = (
  world: World.World,
  edit: Edit,
  filling: typeof Command.FillRegion.Type
) => {
  const { components = {}, prefab, region } = filling;
  const { layer } = Entity.overlay(Entity.prefabComponents(prefab), components);

  if (layer === "floor") {
    return layFloors(world, edit, filling);
  }

  if (layer === "liquid") {
    return pourLiquid(world, edit, filling);
  }

  return placedWhereFits(
    world,
    edit,
    Arr.map(Region.cells(region), (cell) => ({ cell, components, prefab }))
  );
};

const nextEntity = (world: World.World, fresh: NewEntity) =>
  ({ ...fresh, id: Entity.idFor(world.spawned + 1) }) satisfies Present;

const counted = (world: World.World, edit: Edit, entity: Present) =>
  World.apply(
    world,
    Event.Event.cases.EntitiesPlaced.make({ ...edit, entities: [entity] })
  );

export const place = (
  world: World.World,
  edit: Edit,
  entities: typeof Command.PlaceEntities.Type.entities
) =>
  Result.gen(function* () {
    let working = world;
    const placed: Present[] = [];

    for (const { cell, components = {}, prefab } of entities) {
      const entity = nextEntity(working, { cell, components, prefab });
      yield* fitsHere(working, entity);
      working = counted(working, edit, entity);
      placed.push(entity);
    }

    return outcome([], spawned(edit, placed));
  });

export const scatter = (
  world: World.World,
  edit: Edit,
  command: typeof Command.ScatterEntities.Type
) => {
  const random = seededRandom(command.seed);
  const components = command.components ?? {};

  return placedWhereFits(
    world,
    edit,
    Arr.filterMap(Region.cells(command.region), (cell) =>
      random.chance(command.density)
        ? Result.succeed({
            cell,
            components,
            prefab:
              command.prefabs[random.integer(command.prefabs.length)] ??
              command.prefabs[0],
          })
        : Result.failVoid
    )
  );
};

const obstacleAt = (world: World.World, cell: At, self: Id) =>
  Arr.findFirst(
    World.entitiesAt(world, cell),
    (present) =>
      present.id !== self && Entity.components(present).obstacle === true
  );

const existing = (world: World.World, id: Id) =>
  Option.match(World.entity(world, id), {
    onNone: () => Result.fail(new Refusal.UnknownEntity({ entity: id })),
    onSome: Result.succeed,
  });

export const move = (world: World.World, edit: Edit, id: Id, to: At) =>
  Result.gen(function* () {
    const found = yield* existing(world, id);
    const { walk: _ended, ...entity } = found;
    yield* ensurePlaceable(
      world,
      to,
      Entity.components(entity),
      Option.some(id)
    );

    return outcome(
      [],
      [
        Event.Event.cases.EntityMoved.make({
          ...edit,
          entity: { ...entity, cell: to },
          from: Entity.cellAt(found, edit.at),
        }),
      ]
    );
  });

/**
 * Sets an entity walking from where it is at `edit.at` to `to`, through the
 * cells its habitat allows and around obstacles. The walk is checked only
 * here, at its start.
 */
export const walk = (world: World.World, edit: Edit, id: Id, to: At) =>
  Result.gen(function* () {
    const entity = yield* existing(world, id);
    const components = Entity.components(entity);
    const self = Option.some(id);

    if (components.habitat === undefined) {
      return yield* Result.fail(new Refusal.NoHabitat({ entity: id }));
    }

    const from = Entity.cellAt(entity, edit.at);

    if (Cell.same(from, to)) {
      return yield* Result.fail(
        new Refusal.AlreadyThere({ cell: to, entity: id })
      );
    }

    yield* ensurePlaceable(world, to, components, self);

    const obstacle = obstacleAt(world, to, id);

    if (Option.isSome(obstacle)) {
      return yield* Result.fail(
        new Refusal.Obstructed({ cell: to, obstacle: obstacle.value })
      );
    }

    const open = (cell: At) =>
      Option.exists(World.placeAt(world, cell), (found) =>
        Entity.habitat(components).includes(found)
      ) && Option.isNone(obstacleAt(world, cell, id));

    const walking = yield* Option.match(Walk.begin(from, to, edit.at, open), {
      onNone: () => Result.fail(new Refusal.NoPath({ entity: id, from, to })),
      onSome: Result.succeed,
    });

    return outcome(
      [],
      [
        Event.Event.cases.EntityWalked.make({
          ...edit,
          entity: { ...entity, cell: to, walk: walking },
        }),
      ]
    );
  });

export const change = (
  world: World.World,
  edit: Edit,
  id: Id,
  components: Bag
) =>
  Result.gen(function* () {
    const entity = yield* existing(world, id);
    yield* ensurePlaceable(
      world,
      entity.cell,
      Entity.overlay(Entity.prefabComponents(entity.prefab), components),
      Option.some(id)
    );

    return outcome(
      [],
      [
        Event.Event.cases.EntitiesChanged.make({
          ...edit,
          entities: [{ ...entity, components }],
        }),
      ]
    );
  });

const isBeside = (a: At, b: At) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 1;

const clockwiseAround = ({ x, y }: At) =>
  Arr.getSomes([
    Cell.at(x, y - 1),
    Cell.at(x + 1, y - 1),
    Cell.at(x + 1, y),
    Cell.at(x + 1, y + 1),
    Cell.at(x, y + 1),
    Cell.at(x - 1, y + 1),
    Cell.at(x - 1, y),
    Cell.at(x - 1, y - 1),
  ]);

const fallen = (
  world: World.World,
  edit: Edit,
  under: At,
  { count, prefab }: { readonly count: number; readonly prefab: Prefab }
) => {
  let working = world;
  const landed: Present[] = [];

  for (const cell of clockwiseAround(under)) {
    if (landed.length < count) {
      const entity = nextEntity(working, { cell, components: {}, prefab });

      if (Result.isSuccess(fitsHere(working, entity))) {
        working = counted(working, edit, entity);
        landed.push(entity);
      }
    }
  }

  return landed;
};

/**
 * Shakes an entity that bears something, from where the shaker is at
 * `edit.at`. When what it bears is ripe, it falls and begins to grow back;
 * otherwise the entity is shaken and nothing falls.
 */
export const shake = (world: World.World, edit: Edit, by: Id, id: Id) =>
  Result.gen(function* () {
    const shaker = yield* existing(world, by);
    const shaken = yield* existing(world, id);
    const from = Entity.cellAt(shaker, edit.at);
    const to = Entity.cellAt(shaken, edit.at);

    if (!isBeside(from, to)) {
      return yield* Result.fail(
        new Refusal.OutOfReach({ entity: id, from, to })
      );
    }

    const { bears } = Entity.components(shaken);

    if (bears === undefined) {
      return yield* Result.fail(new Refusal.BearsNothing({ entity: id }));
    }

    const ripe = Option.contains(Entity.ripeness(shaken, edit.at), 1);

    const fell = ripe
      ? fallen(world, edit, to, {
          count: bears.count,
          prefab: Entity.prefabName(bears.prefab),
        })
      : [];

    return outcome(
      [],
      [
        Event.Event.cases.EntityShaken.make({
          ...edit,
          by: shaker,
          entity: ripe
            ? {
                ...shaken,
                components: { ...shaken.components, shakenAt: edit.at },
              }
            : shaken,
          fell,
        }),
      ]
    );
  });

export const remove = (world: World.World, ids: readonly Id[]) =>
  Result.gen(function* () {
    const entities = yield* Result.all(
      Arr.map(Arr.dedupe(ids), (id) => existing(world, id))
    );

    return outcome(entities);
  });

export const clear = (
  world: World.World,
  region: typeof Region.Region.Type,
  removing: typeof Command.Clearing.Type | undefined
) =>
  outcome(
    Arr.filter(entitiesIn(world, Region.cells(region)), (entity) =>
      removing === undefined
        ? !Entity.isFloor(entity) && !Entity.isLiquid(entity)
        : removing._tag === "Terrain" || entity.prefab === removing.prefab
    )
  );

export const settled = (
  world: World.World,
  edit: Edit,
  { dropped, events }: Outcome
) => {
  const after = World.applyAll(world, [...removed(edit, dropped), ...events]);

  const touched = [
    ...Arr.map(dropped, (entity) => entity.cell),
    ...Arr.flatMap(events, Event.cells),
  ];

  return [
    ...removed(edit, [...dropped, ...misfitsIn(after, touched)]),
    ...events,
  ];
};
