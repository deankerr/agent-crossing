import * as Schema from "effect/Schema";

/**
 * A named piece of data about an entity. Each component has a file of its
 * own under `components/`, and none is named here. `of` gives the component
 * with a value, to spread into a prefab or an entity.
 */
export const make = <Value extends Schema.Top>(
  name: string,
  schema: Value
) => ({
  is: Schema.is(schema),
  name,
  of: (value: Value["Type"]) => ({ [name]: value }),
  schema,
});
