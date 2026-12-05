import * as Schema from "effect/Schema";

import * as SimEffect from "../engine/SimEffect.ts";

/** An action is refused, with a message saying why. It changes nothing. */
export const Refuse = SimEffect.make({
  data: () => Schema.Struct({ message: Schema.String }),
  name: "refuse",
  roles: Schema.Struct({}),
  run: () => ({ changes: [], sends: [] }),
});

/** The refusal of an action, with its message, as a requirement gives it. */
export const refuse = (message: string) => Refuse.send({}, { message });
