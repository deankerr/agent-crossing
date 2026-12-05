import * as Schema from "effect/Schema";

import { HasSledgehammer } from "../components/HasSledgehammer.ts";
import { refuse } from "../effects/Refuse.ts";
import * as SimAction from "../engine/SimAction.ts";

/** Smash something, or whatever is in a cell, with a sledgehammer. */
export const Smash = SimAction.make({
  automatic: false,
  data: Schema.Struct({}),
  name: "smash",
  requirements: [
    SimAction.has(HasSledgehammer, refuse("You need a sledgehammer to smash.")),
    SimAction.withinReach(refuse("That is too far away to smash.")),
  ],
  targets: ["entity", "cell"],
});
