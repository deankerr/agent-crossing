import * as Arr from "effect/Array";

import type * as Entity from "../primitives/Entity.ts";
import type * as Event from "./Event.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

const put = (world: State, entity: typeof Entity.Entity.Type) => ({
  ...world,
  entities: { ...world.entities, [entity.id]: entity },
});

/** Applies one change. */
export const change = (world: State, next: typeof Event.Change.Type) => {
  if ("create" in next) {
    return {
      ...put(world, { components: {}, id: next.entity, prefab: next.create }),
      nextId: world.nextId + 1,
    };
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
 * can a spectator, to its own copy.
 */
export const event = (world: State, applied: typeof Event.Event.Type) =>
  Arr.reduce(applied.changes, world, change);
