import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import { Chop } from "../actions/Chop.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsTree } from "../components/IsTree.ts";
import { Products } from "../components/Products.ts";
import { Where } from "../components/Where.ts";
import { Become } from "../effects/Become.ts";
import { Remove } from "../effects/Remove.ts";
import { Scatter } from "../effects/Scatter.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";
import { Log } from "../prefabs/log.ts";
import { Stump } from "../prefabs/stump.ts";

/**
 * A plant chopped is cut down. It scatters what it drops, logs first if it
 * is a tree, and a tree leaves a stump where a smaller plant leaves nothing.
 */
export const CutDown = SimCause.make({
  name: "cut down",
  on: Chop.name,
  roles: Schema.Struct({
    target: Cast.role({
      ...IsFlora.fields,
      ...Where.fields,
      ...IsTree.optional,
      ...Products.optional,
    }),
  }),
  run: (_world, { target }) => {
    const prefabs = [
      ...(target.isTree === undefined ? [] : [Log.name, Log.name]),
      ...(target.products ?? []),
    ];

    return [
      ...(Arr.isArrayNonEmpty(prefabs)
        ? [Scatter.send({}, { cell: target.where, prefabs })]
        : []),
      target.isTree === undefined
        ? Remove.send({ target: target.id }, {})
        : Become.send({ target: target.id }, { prefab: Stump.name }),
    ];
  },
});
