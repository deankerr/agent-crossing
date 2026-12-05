import * as Schema from "effect/Schema";

import * as SimAction from "../engine/SimAction.ts";

/** The entities in a cell meet. The world sends it to every cell an action changed. */
export const Meet = SimAction.make({
  automatic: true,
  data: Schema.Struct({}),
  name: "meet",
  requirements: [],
  targets: ["cell"],
});
