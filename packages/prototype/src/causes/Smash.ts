import * as Schema from "effect/Schema";

import { Smash as SmashAction } from "../actions/Smash.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Where } from "../components/Where.ts";
import { Remove } from "../effects/Remove.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** Something small, smashed, is gone. */
export const Smash = SimCause.make({
  name: "smash",
  on: SmashAction.name,
  roles: Schema.Struct({
    target: Cast.role({ ...IsSmall.fields, ...Where.fields }),
  }),
  run: (_world, { target }) => [Remove.send({ target: target.id }, {})],
});
