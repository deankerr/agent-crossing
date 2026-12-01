import * as Schema from "effect/Schema";

import type * as Entity from "./Entity.ts";

/**
 * A named piece of data about an entity. Each component has a file of its
 * own under `components/`, and none is named here. `of` gives the component
 * with a value, to spread into a prefab or an entity. `describe` is the
 * component's own words for its value among an entity's components, as what
 * the entity "is": "at 6,7".
 */
export const make = <Value extends Schema.Top>(
  name: string,
  schema: Value,
  describe?: (value: Value["Type"], tick: number) => string
) => {
  const is = Schema.is(schema);

  return {
    describe: (
      components: (typeof Entity.Entity.Type)["components"],
      tick: number
    ) => {
      const value = components[name];

      return describe !== undefined && is(value)
        ? describe(value, tick)
        : undefined;
    },
    is,
    name,
    of: (value: Value["Type"]) => ({ [name]: value }),
    schema,
  };
};
