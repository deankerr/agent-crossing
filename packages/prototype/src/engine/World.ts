import { pipe } from "effect/Function";
import * as Schema from "effect/Schema";
import * as String from "effect/String";

import { IsInWorld } from "../components/IsInWorld.ts";
import type * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";

export const World = Schema.Struct({
  entities: Schema.Record(Entity.Id, Entity.Entity),
  nextId: Schema.Finite,
  prefabs: Schema.Record(
    Schema.String,
    Schema.Record(Schema.String, Schema.Json)
  ),
});

type State = typeof World.Type;

/**
 * Any entity the world knows of, in the world or not, or an exception when
 * there is none of that id.
 */
export const known = (world: State, id: string) => {
  const entity = world.entities[id];

  if (entity === undefined) {
    throw new Error(`There is no entity ${id}.`);
  }

  return entity;
};

/** A component of an entity: its own, and otherwise its prefab's. */
export const read = <Value extends Schema.Top & { readonly Type: Schema.Json }>(
  world: State,
  entity: typeof Entity.Entity.Type,
  component: ReturnType<typeof Component.make<string, Value>>
) => {
  const value =
    entity.components[component.name] ??
    world.prefabs[entity.prefab]?.[component.name];

  return component.is(value) ? value : undefined;
};

/** Whether an entity is part of the world. */
export const isIn = (world: State, entity: typeof Entity.Entity.Type) =>
  read(world, entity, IsInWorld) !== undefined;

/**
 * The standard lookup: an entity that is in the world, or an exception when
 * there is none of that id, or it is not in the world.
 */
export const get = (world: State, id: string) => {
  const entity = known(world, id);

  if (!isIn(world, entity)) {
    throw new Error(`${id} is not in the world.`);
  }

  return entity;
};

/**
 * Every component of an entity in one record, its own over its prefab's,
 * with its id and prefab beside them.
 */
export const view = (world: State, entity: typeof Entity.Entity.Type) => ({
  id: entity.id,
  prefab: entity.prefab,
  ...world.prefabs[entity.prefab],
  ...entity.components,
});

/**
 * The id the next new entity will get, from its prefab: "apple tree" gives
 * `apple-tree-12`.
 */
export const newId = (world: State, prefab: string) =>
  `${pipe(prefab, String.toLowerCase, String.replaceAll(" ", "-"))}-${world.nextId}`;
