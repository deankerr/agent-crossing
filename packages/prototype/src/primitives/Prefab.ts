import type * as Entity from "./Entity.ts";

/**
 * What an entity starts as: a name and its components. Each prefab has a
 * file of its own under `prefabs/`, and none is named here.
 */
export const make = (
  name: string,
  components: (typeof Entity.Entity.Type)["components"]
) => ({ components, name });
