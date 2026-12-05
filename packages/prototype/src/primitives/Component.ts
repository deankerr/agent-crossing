import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

/**
 * A named piece of data about an entity. Each component has a file of its
 * own under `components/`, and none is named here. `of` gives the component
 * with a value, to spread into a prefab or an entity. `fields` gives it as a
 * field of a schema, to spread into the components a role asks for, and
 * `optional` gives it as a field the role may go without, for "unless it
 * has".
 */
export const make = <const Name extends string, Value extends Schema.Top>(
  name: Name,
  schema: Value
) => ({
  fields: Record.singleton(name, schema),
  is: Schema.is(schema),
  name,
  of: (value: Value["Type"]) => ({ [name]: value }),
  optional: Record.singleton(name, Schema.optionalKey(schema)),
  schema,
});
