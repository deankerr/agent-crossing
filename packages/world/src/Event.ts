import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import * as Cell from "./Cell.ts";
import * as Entity from "./Entity.ts";
import { Timestamp } from "./internal/timestamp.ts";

export { Timestamp } from "./internal/timestamp.ts";

/** The position of an event in the world's history. */
export const Seq = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

/** No event carries more entities than this; `decide` splits bigger edits. */
export const MAX_ITEMS = 1000;

const upToLimit = <S extends Schema.Top>(item: S) =>
  Schema.NonEmptyArray(item).check(Schema.isMaxLength(MAX_ITEMS));

const edit = { at: Timestamp };

/** What happened to the world, kept as its history. Each event says everything that happened, read without the world. */
export const Event = Schema.TaggedUnion({
  /** New entities, floors and liquids among them. */
  EntitiesPlaced: { ...edit, entities: upToLimit(Entity.Entity) },
  /** Each entity as it is afterwards, keeping its id and cell, with a new prefab or new own components. */
  EntitiesChanged: { ...edit, entities: upToLimit(Entity.Entity) },
  /** The entity as it is afterwards, at its new cell, and the cell it was at when it moved. */
  EntityMoved: { ...edit, entity: Entity.Entity, from: Cell.Cell },
  /** The entity as it is afterwards, kept at the end of its walk; the walk's path begins where it was. */
  EntityWalked: { ...edit, entity: Entity.Walking },
  /** The entity shaken as it is afterwards, the entity that shook it, and the new entities that fell from it, if any. */
  EntityShaken: {
    ...edit,
    by: Entity.Entity,
    entity: Entity.Entity,
    fell: Schema.Array(Entity.Entity),
  },
  /** The entities as they were. */
  EntitiesRemoved: { ...edit, entities: upToLimit(Entity.Entity) },
});

const cellsOf = ({
  entities,
}: {
  readonly entities: readonly (typeof Entity.Entity.Type)[];
}) => Arr.map(entities, (entity) => entity.cell);

/** The cells an event touched, where things are now before where they were. */
export const cells = (event: typeof Event.Type) => {
  const touched: readonly (typeof Cell.Cell.Type)[] = Event.match(event, {
    EntitiesChanged: cellsOf,
    EntitiesPlaced: cellsOf,
    EntitiesRemoved: cellsOf,
    EntityMoved: ({ entity, from }) => [entity.cell, from],
    EntityShaken: ({ entity, fell }) => [
      entity.cell,
      ...cellsOf({ entities: fell }),
    ],
    EntityWalked: ({ entity }) => entity.walk.path,
  });

  return touched;
};
