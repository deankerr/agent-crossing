import * as Schema from "effect/Schema";

import * as SimAction from "../engine/SimAction.ts";

/** Read something. */
export const Read = SimAction.make({
  automatic: false,
  data: Schema.Struct({}),
  name: "read",
  requirements: [],
  targets: ["entity"],
});
