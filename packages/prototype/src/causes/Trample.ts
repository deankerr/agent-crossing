import * as Schema from "effect/Schema";

import { Meet } from "../actions/Meet.ts";
import { IsCharacter } from "../components/IsCharacter.ts";
import { TramplesInto } from "../components/TramplesInto.ts";
import { Where } from "../components/Where.ts";
import { Become } from "../effects/Become.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** What a character meets, if it can be trampled, is trampled. */
export const Trample = SimCause.make({
  name: "trample",
  on: Meet.name,
  roles: Schema.Struct({
    trampled: Cast.role({ ...TramplesInto.fields, ...Where.fields }),
    trampler: Cast.role(IsCharacter.fields),
  }),
  run: (_world, { trampled }) => [
    Become.send({ target: trampled.id }, { prefab: trampled.tramplesInto }),
  ],
});
