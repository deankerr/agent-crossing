import * as Schema from "effect/Schema";

import * as Entity from "../primitives/Entity.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

/**
 * The things an effect can do to the world: set a component, remove one, or
 * create an entity. Nothing deletes an entity: one whose cell is removed is
 * nowhere.
 */
export const Change = Schema.Union([
  Schema.Struct({
    component: Schema.String,
    entity: Entity.Id,
    set: Schema.Unknown,
  }),
  Schema.Struct({ entity: Entity.Id, remove: Schema.String }),
  Schema.Struct({ create: Schema.String, entity: Entity.Id }),
]);

const put = (world: State, entity: typeof Entity.Entity.Type) => ({
  ...world,
  entities: { ...world.entities, [entity.id]: entity },
});

/**
 * The one way a world changes. The world applies a change with it, and so
 * can a spectator, to its own copy.
 */
export const apply = (world: State, next: typeof Change.Type) => {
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
