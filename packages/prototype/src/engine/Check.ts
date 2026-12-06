import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";

/**
 * What an action checked, recorded in its event: one read or one search,
 * what the action required of it, and whether that passed.
 */

// One read, exactly as `ctx.read` gives it.
const Read = Schema.Struct({
  component: Schema.String,
  entityId: Entity.Id,
  found: Schema.Json,
});

// One search of cells for a component: a read entry for every entity in the
// world at those cells, and the ids of the entities it does not count.
const Search = Schema.Struct({
  cells: Schema.Array(Cell.Cell),
  component: Schema.String,
  entries: Schema.Array(Read),
  except: Schema.Array(Entity.Id),
});

export const Check = Schema.Union([
  Schema.Struct({
    passed: Schema.Boolean,
    read: Read,
    required: Schema.Union([
      Schema.Literals(["set", "unset"]),
      Schema.Struct({ equals: Cell.Cell }),
      Schema.Struct({ oneStepFrom: Cell.Cell }),
    ]),
  }),
  Schema.Struct({
    passed: Schema.Boolean,
    required: Schema.Literals(["some", "none"]),
    search: Search,
  }),
]);

// A read whose value is a cell.
type CellRead = Omit<typeof Read.Type, "found"> & {
  readonly found: typeof Cell.Cell.Type | null;
};

/** The entries a search counts that are set: what it found. */
export const found = ({ entries, except }: typeof Search.Type) =>
  Arr.filter(
    entries,
    (entry) => entry.found !== null && !Arr.contains(except, entry.entityId)
  );

/** The read's component is set. */
export const set = (read: typeof Read.Type) => ({
  passed: read.found !== null,
  read,
  required: "set" as const,
});

/** The read's component is not set. */
export const unset = (read: typeof Read.Type) => ({
  passed: read.found === null,
  read,
  required: "unset" as const,
});

/** The read's cell is that cell. */
export const equals = (read: CellRead, cell: typeof Cell.Cell.Type) => ({
  passed: read.found !== null && Cell.equals(read.found, cell),
  read,
  required: { equals: cell },
});

/** The read's cell is one step from that cell. */
export const oneStepFrom = (read: CellRead, cell: typeof Cell.Cell.Type) => ({
  passed: read.found !== null && Cell.isOneStep(read.found, cell),
  read,
  required: { oneStepFrom: cell },
});

/** The search counts at least one entry that is set. */
export const some = (search: typeof Search.Type) => ({
  passed: Arr.isArrayNonEmpty(found(search)),
  required: "some" as const,
  search,
});

/** The search counts no entry that is set. */
export const none = (search: typeof Search.Type) => ({
  passed: !Arr.isArrayNonEmpty(found(search)),
  required: "none" as const,
  search,
});
