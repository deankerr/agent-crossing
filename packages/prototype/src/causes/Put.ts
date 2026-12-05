import * as Schema from "effect/Schema";

import { Put as PutAction } from "../actions/Put.ts";
import { Put as PutEffect } from "../effects/Put.ts";
import * as SimCause from "../engine/SimCause.ts";

/** What is put in a cell is put there. */
export const Put = SimCause.make({
  name: "put",
  on: PutAction.name,
  roles: Schema.Struct({}),
  run: (_world, _cast, { cell, data }) =>
    cell === undefined ? [] : [PutEffect.send({}, { ...data, cell })],
});
