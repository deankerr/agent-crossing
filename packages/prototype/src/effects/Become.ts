import * as Record from "effect/Record";
import * as Schema from "effect/Schema";

import { Where } from "../components/Where.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimEffect from "../engine/SimEffect.ts";
import * as World from "../engine/World.ts";

/**
 * Something becomes something else: it is removed, and a new entity of a
 * prefab the world knows takes its cell.
 */
export const Become = SimEffect.make({
  data: (world) =>
    Schema.Struct({
      prefab: Schema.String.check(
        Schema.makeFilter((prefab) => Record.has(world.prefabs, prefab))
      ),
    }),
  name: "become",
  roles: Schema.Struct({ target: Cast.role(Where.fields) }),
  run: (world, { target }, { prefab }) => {
    const id = World.newId(world, prefab);

    return {
      changes: [
        { entity: target.id, remove: Where.name },
        { create: prefab, entity: id },
        { component: Where.name, entity: id, set: target.where },
      ],
      sends: [],
    };
  },
});
