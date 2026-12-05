import * as Schema from "effect/Schema";

import { Where } from "../components/Where.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimEffect from "../engine/SimEffect.ts";
import * as Cell from "../primitives/Cell.ts";

/** Something moves to a cell. */
export const Move = SimEffect.make({
  data: () => Schema.Struct({ cell: Cell.Cell }),
  name: "move",
  roles: Schema.Struct({ target: Cast.role(Where.fields) }),
  run: (_world, { target }, { cell }) => ({
    changes: [{ component: Where.name, entity: target.id, set: cell }],
    sends: [],
  }),
});
