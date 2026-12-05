import * as Arr from "effect/Array";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

import { Name } from "../components/Name.ts";
import { Where } from "../components/Where.ts";
import * as Send from "../engine/Send.ts";
import * as SimEffect from "../engine/SimEffect.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/**
 * A new entity of a prefab the world knows is put at a cell, with any
 * components of its own. It takes its id from its name if it has one, and
 * otherwise from its prefab: `luna-1`, `apple-15`.
 */
export const Put = SimEffect.make({
  data: (world) =>
    Schema.Struct({
      cell: Cell.Cell,
      components: Schema.optionalKey(Send.Data),
      prefab: Schema.String.check(
        Schema.makeFilter((prefab) => Record.has(world.prefabs, prefab))
      ),
    }),
  name: "put",
  roles: Schema.Struct({}),
  run: (world, _cast, { cell, components = {}, prefab }) => {
    const name = components[Name.name];
    const id = World.newId(world, Name.is(name) ? name : prefab);

    return {
      changes: [
        { create: prefab, entity: id },
        { component: Where.name, entity: id, set: cell },
        ...Arr.map(Record.toEntries(components), ([component, set]) => ({
          component,
          entity: id,
          set,
        })),
      ],
      sends: [],
    };
  },
});
