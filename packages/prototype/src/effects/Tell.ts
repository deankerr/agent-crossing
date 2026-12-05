import * as Schema from "effect/Schema";

import * as SimEffect from "../engine/SimEffect.ts";

/** Something is read: its message is told. It changes nothing. */
export const Tell = SimEffect.make({
  data: () => Schema.Struct({ message: Schema.String }),
  name: "tell",
  roles: Schema.Struct({}),
  run: () => ({ changes: [], sends: [] }),
});
