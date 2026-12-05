import * as Schema from "effect/Schema";

import { Dig } from "../actions/Dig.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Where } from "../components/Where.ts";
import { Remove } from "../effects/Remove.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** Something rooted, dug, is dug up. */
export const DigUp = SimCause.make({
  name: "dig up",
  on: Dig.name,
  roles: Schema.Struct({
    target: Cast.role({ ...IsRooted.fields, ...Where.fields }),
  }),
  run: (_world, { target }) => [Remove.send({ target: target.id }, {})],
});
