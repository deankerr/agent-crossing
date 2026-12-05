import * as Arr from "effect/Array";
import { pipe } from "effect/Function";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";
import * as String from "effect/String";

import { IsInWorld } from "../components/IsInWorld.ts";
import type * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";

/**
 * Every entity the world knows of, in the world or not, by id; the number
 * the next new entity's id ends in; and each prefab's components, by name.
 */
export const World = Schema.Struct({
  entities: Schema.Record(Entity.Id, Entity.Entity),
  nextId: Schema.Finite,
  prefabs: Schema.Record(
    Schema.String,
    Schema.Record(Schema.String, Schema.Json)
  ),
});

type State = typeof World.Type;

type Components = (typeof Entity.Entity.Type)["components"];

/** A world with no entities, and the prefabs given. */
export const make = (
  prefabs: readonly { readonly components: Components; readonly name: string }[]
) => {
  const empty: State = {
    entities: {},
    nextId: 1,
    prefabs: Record.fromEntries(
      Arr.map(prefabs, (prefab) => [prefab.name, prefab.components])
    ),
  };

  return empty;
};

// Any entity the world knows of, or an exception when there is none.
const known = (world: State, id: string) => {
  const entity = world.entities[id];

  if (entity === undefined) {
    throw new Error(`There is no entity ${id}.`);
  }

  return entity;
};

// A component's value: the entity's own, else its prefab's, else `null`.
const value = <Of extends Component.Value>(
  world: State,
  entity: typeof Entity.Entity.Type,
  component: Component.Component<Of>
) => {
  const found =
    entity.components[component.name] ??
    world.prefabs[entity.prefab]?.[component.name];

  return component.is(found) ? found : null;
};

/**
 * One component of one entity the world knows of, in the world or not, as a
 * fact that can be cited: `found` is `null` when it is not set.
 */
export const read = <Of extends Component.Value>(
  world: State,
  entityId: string,
  component: Component.Component<Of>
) => ({
  component: component.name,
  entityId,
  found: value(world, known(world, entityId), component),
});

// The entities in the world, in the order they were made.
const present = (world: State) =>
  Arr.filter(
    Record.values(world.entities),
    (entity) => value(world, entity, IsInWorld) !== null
  );

/** The ids of the entities in the world that have a component. */
export const having = <Of extends Component.Value>(
  world: State,
  component: Component.Component<Of>
) =>
  Arr.map(
    Arr.filter(
      present(world),
      (entity) => value(world, entity, component) !== null
    ),
    (entity) => entity.id
  );

// The world with one entity put in place of the one of its id.
const replace = (world: State, entity: typeof Entity.Entity.Type) => ({
  ...world,
  entities: { ...world.entities, [entity.id]: entity },
});

/**
 * A new entity from a prefab, in the world, with components of its own:
 * gives the new world, its id, and every component it was given, with
 * `isInWorld`. An unknown prefab throws.
 */
export const create = (
  world: State,
  prefab: string,
  components: Components
) => {
  if (world.prefabs[prefab] === undefined) {
    throw new Error(`There is no prefab ${prefab}.`);
  }

  const id = `${pipe(prefab, String.toLowerCase, String.replaceAll(" ", "-"))}-${world.nextId}`;
  const own = { ...components, ...IsInWorld.of(true) };

  return {
    components: own,
    id,
    world: {
      ...replace(world, { components: own, id, prefab }),
      nextId: world.nextId + 1,
    },
  };
};

/** The world with a component of an entity set to a value. */
export const set = <Of extends Component.Value>(
  world: State,
  entityId: string,
  component: Component.Component<Of>,
  to: Of["Type"]
) => {
  const entity = known(world, entityId);

  return replace(world, {
    ...entity,
    components: { ...entity.components, ...component.of(to) },
  });
};

/** The world with an entity's own value of a component removed. */
export const unset = <Of extends Component.Value>(
  world: State,
  entityId: string,
  component: Component.Component<Of>
) => {
  const entity = known(world, entityId);

  return replace(world, {
    ...entity,
    components: Record.remove(entity.components, component.name),
  });
};

/**
 * Every entity the world knows of, in the world or not, as one record: its
 * id and prefab, and every component, its own over its prefab's.
 */
export const view = (world: State) =>
  Arr.map(Record.values(world.entities), (entity) => ({
    id: entity.id,
    prefab: entity.prefab,
    ...world.prefabs[entity.prefab],
    ...entity.components,
  }));
