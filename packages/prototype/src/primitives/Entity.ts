import * as Schema from "effect/Schema";

export const Id = Schema.String;

/**
 * One thing in the world: an id, the prefab it was made from, and the
 * components that are its own. The rest of its components are read from its
 * prefab.
 */
export const Entity = Schema.Struct({
  components: Schema.Record(Schema.String, Schema.Unknown),
  id: Id,
  prefab: Schema.String,
});
