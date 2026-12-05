import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import { Put } from "../actions/Put.ts";
import * as SimEffect from "../engine/SimEffect.ts";
import * as Cell from "../primitives/Cell.ts";

/**
 * Things are scattered around a cell: each prefab is put into one of the
 * cells around it, in their fixed order. It changes nothing itself.
 */
export const Scatter = SimEffect.make({
  data: () =>
    Schema.Struct({ cell: Cell.Cell, prefabs: Schema.Array(Schema.String) }),
  name: "scatter",
  roles: Schema.Struct({}),
  run: (_world, _cast, { cell, prefabs }) => ({
    changes: [],
    sends: Arr.map(Arr.zip(prefabs, Cell.around(cell)), ([prefab, at]) => ({
      action: Put.name,
      data: { prefab },
      target: at,
    })),
  }),
});
