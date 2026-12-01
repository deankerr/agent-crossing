import * as Schema from "effect/Schema";

export const Id = Schema.String;

const Components = Schema.Record(Schema.String, Schema.Unknown);

interface Thing {
  readonly components: typeof Components.Type;
  readonly id: string;
  readonly inventory: readonly Thing[];
  readonly prefab: string;
}

/**
 * One thing in the world: an id, the prefab it was made from, the components
 * that are its own, and its inventory: the entities inside it. Every entity
 * has an inventory, a tree as much as a character. The rest of its components
 * are read from its prefab.
 */
export const Entity: Schema.Codec<Thing> = Schema.Struct({
  components: Components,
  id: Id,
  inventory: Schema.Array(Schema.suspend(() => Entity)),
  prefab: Schema.String,
});
