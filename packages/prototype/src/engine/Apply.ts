import * as Arr from "effect/Array";
import * as Option from "effect/Option";

import { Where } from "../components/Where.ts";
import type * as Entity from "../primitives/Entity.ts";
import type * as Event from "./Event.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

type Thing = typeof Entity.Entity.Type;

const put = (world: State, entity: Thing) => ({
  ...world,
  entities: { ...world.entities, [entity.id]: entity },
});

/** Applies one change. */
export const change = (world: State, next: typeof Event.Change.Type) => {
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
export const event = (world: State, applied: typeof Event.Event.Type) =>
  Arr.reduce(applied.changes, world, change);
