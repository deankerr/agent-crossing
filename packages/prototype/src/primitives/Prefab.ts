import type * as Entity from "./Entity.ts";

/**
 * A template for an entity: a name, and the components copied onto each
 * entity made from it. Each prefab has a file of its own under `prefabs/`,
 * and none is named here.
 */
export const make = (
  name: string,
  components: (typeof Entity.Entity.Type)["components"]
) => ({ components, name });
