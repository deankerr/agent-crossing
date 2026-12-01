import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

import * as Cell from "./Cell.ts";
import type * as Component from "./Component.ts";
import { Where } from "./components/Where.ts";
import * as Entity from "./Entity.ts";
import type * as Event from "./Event.ts";
import * as Schedule from "./Schedule.ts";

export const World = Schema.Struct({
  entities: Schema.Record(Entity.Id, Entity.Entity),
  nextId: Schema.Finite,
  prefabs: Schema.Record(
    Schema.String,
    Schema.Record(Schema.String, Schema.Unknown)
  ),
  schedule: Schema.Array(Schedule.Entry),
  tick: Schema.Finite,
});

type State = typeof World.Type;

/** A component of an entity: its own, and otherwise its prefab's. */
export const read = <Value extends Schema.Top>(
  world: State,
  entity: typeof Entity.Entity.Type,
  component: ReturnType<typeof Component.make<Value>>
) => {
  const value =
    entity.components[component.name] ??
    world.prefabs[entity.prefab]?.[component.name];

  return component.is(value) ? value : undefined;
};

type Thing = typeof Entity.Entity.Type;

/** The cell an entity is at, if it is at one. */
export const cellOf = (world: State, entity: Thing) =>
  read(world, entity, Where);

/** An entity out in the world, by id. */
export const find = (world: State, id: string | undefined) =>
  id === undefined ? undefined : world.entities[id];

/** An entity as its prefab alone would make it. */
export const blank = (id: string, prefab: string) => ({
  components: {},
  id,
  inventory: [],
  prefab,
});

/** The ids the next `count` new entities will get. */
export const nextIds = (world: State, count: number) =>
  Arr.makeBy(count, (index) => `e${world.nextId + index}`);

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

const put = (world: State, entity: Thing) => ({
  ...world,
  entities: { ...world.entities, [entity.id]: entity },
});

const change = (world: State, next: typeof Event.Change.Type) => {
  if ("schedule" in next) {
    return { ...world, schedule: [...world.schedule, next.schedule] };
  }

  if ("create" in next) {
    return {
      ...put(world, {
        components: {},
        id: next.entity,
        inventory: [],
        prefab: next.create,
      }),
      nextId: world.nextId + 1,
    };
  }

  if ("into" in next) {
    const entity = world.entities[next.entity];
    const holder = world.entities[next.into];

    if (entity === undefined || holder === undefined) {
      return world;
    }

    const { [entity.id]: _moved, ...entities } = world.entities;
    const { [Where.name]: _where, ...components } = entity.components;

    return put(
      { ...world, entities },
      {
        ...holder,
        inventory: [...holder.inventory, { ...entity, components }],
      }
    );
  }

  if ("outOf" in next) {
    const holder = world.entities[next.outOf];

    const entity = Option.getOrUndefined(
      Arr.findFirst(holder?.inventory ?? [], (held) => held.id === next.entity)
    );

    if (holder === undefined || entity === undefined) {
      return world;
    }

    return put(
      put(world, {
        ...holder,
        inventory: Arr.filter(
          holder.inventory,
          (held) => held.id !== entity.id
        ),
      }),
      entity
    );
  }

  const entity = world.entities[next.entity];

  if (entity === undefined) {
    return world;
  }

  const name = "remove" in next ? next.remove : next.component;
  const { [name]: _removed, ...rest } = entity.components;
  const components = "remove" in next ? rest : { ...rest, [name]: next.set };

  return put(world, { ...entity, components });
};

/**
 * The one way a world changes. The world applies an event with it, and so
 * does a spectator, to its own copy.
 */
export const apply = (world: State, event: typeof Event.Event.Type) =>
  Arr.reduce(event.changes, world, change);
