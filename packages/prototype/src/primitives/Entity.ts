import * as Schema from "effect/Schema";

export const Id = Schema.String;

/** One thing in the world: an id and its components. */
export const Entity = Schema.Struct({
  components: Schema.Record(Schema.String, Schema.Json),
  id: Id,
});
