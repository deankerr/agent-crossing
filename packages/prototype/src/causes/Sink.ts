import * as Schema from "effect/Schema";

import { Meet } from "../actions/Meet.ts";
import { IsCharacter } from "../components/IsCharacter.ts";
import { IsWater } from "../components/IsWater.ts";
import { Where } from "../components/Where.ts";
import { Remove } from "../effects/Remove.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** What meets water sinks, unless it is a character. */
export const Sink = SimCause.make({
  name: "sink",
  on: Meet.name,
  roles: Schema.Struct({
    sunk: Cast.role({ ...Where.fields, ...IsCharacter.optional }),
    water: Cast.role(IsWater.fields),
  }),
  run: (_world, { sunk }) =>
    sunk.isCharacter === undefined
      ? [Remove.send({ target: sunk.id }, {})]
      : [],
});
