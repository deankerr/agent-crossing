import * as Arr from "effect/Array";
import { pipe } from "effect/Function";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";
import * as String from "effect/String";

import { IsInWorld } from "../components/IsInWorld.ts";
import type * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";

/** Every entity the world knows of, in the world or not, by id. */
export const World = Schema.Struct({
  entities: Schema.Record(Entity.Id, Entity.Entity),
});

/**
 * One change to one entity: the value a component became, `null` when it was
 * unset.
 */
export const Change = Schema.Struct({
  became: Schema.Json,
  component: Schema.String,
  entityId: Entity.Id,
});

type State = typeof World.Type;

type Components = (typeof Entity.Entity.Type)["components"];

/** A world with no entities. */
export const make = () => {
  const empty: State = { entities: {} };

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

// A component's value, or `null` when it is not set.
const value = <Of extends Component.Value>(
  entity: typeof Entity.Entity.Type,
  component: Component.Component<Of>
) => {
  const found = entity.components[component.name];

  return component.is(found) ? found : null;
};

/**
 * One component of one entity the world knows of, in the world or not, as a
 * fact a check can hold: `found` is `null` when it is not set.
 */
export const read = <Of extends Component.Value>(
  world: State,
  entityId: string,
  component: Component.Component<Of>
) => ({
  component: component.name,
  entityId,
  found: value(known(world, entityId), component),
});

// The entities in the world, in the order they were made.
const present = (world: State) =>
  Arr.filter(
    Record.values(world.entities),
    (entity) => value(entity, IsInWorld) !== null
  );

/** The ids of the entities in the world that have a component. */
export const having = <Of extends Component.Value>(
  world: State,
  component: Component.Component<Of>
) =>
  Arr.map(
    Arr.filter(present(world), (entity) => value(entity, component) !== null),
    (entity) => entity.id
  );

/**
 * The id a new entity from a prefab would get: the prefab's name, and the
 * count of entities the world knows of plus one, since none is ever deleted.
 */
export const newId = (world: State, prefab: string) =>
  `${pipe(prefab, String.toLowerCase, String.replaceAll(" ", "-"))}-${Record.size(world.entities) + 1}`;

/**
 * The world with one change made: the entity's value of the component set,
 * or removed when it became `null`. An id the world has not seen joins it.
 * The only way the world changes.
 */
export const apply = (world: State, change: typeof Change.Type) => {
  const components: Components =
    world.entities[change.entityId]?.components ?? {};

  return {
    ...world,
    entities: {
      ...world.entities,
      [change.entityId]: {
        components:
          change.became === null
            ? Record.remove(components, change.component)
            : { ...components, [change.component]: change.became },
        id: change.entityId,
      },
    },
  };
};
