import * as Schema from "effect/Schema";

import * as SimAction from "../engine/SimAction.ts";

/** Look around. */
export const Look = SimAction.make({
  automatic: false,
  data: Schema.Struct({}),
  name: "look",
  requirements: [],
  targets: ["none"],
});
