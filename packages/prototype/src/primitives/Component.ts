import * as Schema from "effect/Schema";

/** The schema of a component's value, which is JSON. */
export type Value = Schema.Top & { readonly Type: Schema.Json };

/**
 * A named piece of data about an entity. Each component has a file of its
 * own under `components/`, and none is named here. `of` gives the component
 * with a value, to spread into a prefab or an entity, and `is` tells
 * whether a value is one.
 */
export const make = <const Name extends string, Of extends Value>(
  name: Name,
  schema: Of
) => ({
  is: Schema.is(schema),
  name,
  // A method, so a component of any schema can stand in a list of components
  // of any value, as the catalog's reactions do.
  of(value: Of["Type"]) {
    return { [name]: value };
  },
  schema,
});

/** A component whose value has the schema `Of`. */
export type Component<Of extends Value> = ReturnType<typeof make<string, Of>>;
