import * as Schema from "effect/Schema";

import { refuse } from "../effects/Refuse.ts";
import * as SimAction from "../engine/SimAction.ts";

/** Move to a cell next to the doer. */
export const Move = SimAction.make({
  automatic: false,
  data: Schema.Struct({}),
  name: "move",
  requirements: [
    SimAction.withinReach(refuse("You can only move to a cell next to you.")),
  ],
  targets: ["cell"],
});
