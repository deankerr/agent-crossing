import * as Schema from "effect/Schema";

/**
 * A named piece of data about an entity. Each component has a file of its
 * own under `components/`, and none is named here. Its value is JSON. `of` gives the component
 * with a value, to spread into a prefab or an entity, and `is` tells
 * whether a value is one.
 */
export const make = <
  const Name extends string,
  Value extends Schema.Top & { readonly Type: Schema.Json },
>(
  name: Name,
  schema: Value
) => ({
  is: Schema.is(schema),
  name,
  of: (value: Value["Type"]) => ({ [name]: value }),
  schema,
});
