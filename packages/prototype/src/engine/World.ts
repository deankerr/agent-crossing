import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

import type * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";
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

/** An entity anywhere in the world, out in it or in an inventory, by id. */
export const locate = (world: State, id: string) =>
  world.entities[id] ??
  Option.getOrUndefined(
    Arr.findFirst(
      Arr.flatMap(Record.values(world.entities), (entity) => entity.inventory),
      (held) => held.id === id
    )
  );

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
