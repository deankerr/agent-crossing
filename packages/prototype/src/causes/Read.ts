import * as Schema from "effect/Schema";

import { Read as ReadAction } from "../actions/Read.ts";
import { Message } from "../components/Message.ts";
import { Tell } from "../effects/Tell.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";

/** Something with a message, read, tells it. */
export const Read = SimCause.make({
  name: "read",
  on: ReadAction.name,
  roles: Schema.Struct({ target: Cast.role(Message.fields) }),
  run: (_world, { target }) => [Tell.send({}, { message: target.message })],
});
