import * as Schema from "effect/Schema";

import * as SimEffect from "../engine/SimEffect.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";

/** Entities are shown, each by id, label and cell. It changes nothing. */
export const Show = SimEffect.make({
  data: () =>
    Schema.Struct({
      entities: Schema.Array(
        Schema.Struct({
          id: Entity.Id,
          label: Schema.optionalKey(Schema.String),
          where: Cell.Cell,
        })
      ),
    }),
  name: "show",
  roles: Schema.Struct({}),
  run: () => ({ changes: [], sends: [] }),
});
