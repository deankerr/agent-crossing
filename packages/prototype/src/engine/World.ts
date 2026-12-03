import * as Schema from "effect/Schema";

import type * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";

export const World = Schema.Struct({
  entities: Schema.Record(Entity.Id, Entity.Entity),
  nextId: Schema.Finite,
  prefabs: Schema.Record(
    Schema.String,
    Schema.Record(Schema.String, Schema.Unknown)
  ),
});

type State = typeof World.Type;

/** A component of an entity: its own, and otherwise its prefab's. */
export const read = <Value extends Schema.Top>(
  world: State,
  entity: typeof Entity.Entity.Type,
  component: ReturnType<typeof Component.make<string, Value>>
) => {
  const value =
    entity.components[component.name] ??
    world.prefabs[entity.prefab]?.[component.name];

  return component.is(value) ? value : undefined;
};

/**
 * Every component of an entity in one record, its own over its prefab's,
 * with its id beside them.
 */
export const view = (world: State, id: string) => {
  const entity = world.entities[id];

  return entity === undefined
    ? undefined
    : { ...world.prefabs[entity.prefab], ...entity.components, id };
};

/**
 * The id a new entity of a prefab will get: the next one, or one further
 * along when several are made at once.
 */
export const newId = (world: State, prefab: string, offset = 0) =>
  `${prefab}-${world.nextId + offset}`;
