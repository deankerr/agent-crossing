import * as Schema from "effect/Schema";

import { Move as MoveAction } from "../actions/Move.ts";
import { Where } from "../components/Where.ts";
import { Move as MoveEffect } from "../effects/Move.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** The doer of a move moves to the cell. */
export const Move = SimCause.make({
  name: "move",
  on: MoveAction.name,
  roles: Schema.Struct({ subject: Cast.role(Where.fields) }),
  run: (_world, { subject }, { cell }) =>
    cell === undefined
      ? []
      : [MoveEffect.send({ target: subject.id }, { cell })],
});
