import * as Schema from "effect/Schema";

import { Smash } from "../actions/Smash.ts";
import { BreaksInto } from "../components/BreaksInto.ts";
import { Where } from "../components/Where.ts";
import { Become } from "../effects/Become.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** Something that breaks, smashed, becomes what it breaks into. */
export const Break = SimCause.make({
  name: "break",
  on: Smash.name,
  roles: Schema.Struct({
    target: Cast.role({ ...BreaksInto.fields, ...Where.fields }),
  }),
  run: (_world, { target }) => [
    Become.send({ target: target.id }, { prefab: target.breaksInto }),
  ],
});
