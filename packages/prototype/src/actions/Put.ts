import * as Schema from "effect/Schema";

import * as Send from "../engine/Send.ts";
import * as SimAction from "../engine/SimAction.ts";

/** Put a new entity of a prefab in a cell, with any components of its own. */
export const Put = SimAction.make({
  automatic: false,
  data: Schema.Struct({
    components: Schema.optionalKey(Send.Data),
    prefab: Schema.String,
  }),
  name: "put",
  requirements: [],
  targets: ["cell"],
});
