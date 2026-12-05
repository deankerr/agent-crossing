import * as Schema from "effect/Schema";

import { HasAxe } from "../components/HasAxe.ts";
import { refuse } from "../effects/Refuse.ts";
import * as SimAction from "../engine/SimAction.ts";

/** Chop something, or whatever is in a cell, with an axe. */
export const Chop = SimAction.make({
  automatic: false,
  data: Schema.Struct({}),
  name: "chop",
  requirements: [
    SimAction.has(HasAxe, refuse("You need an axe to chop.")),
    SimAction.withinReach(refuse("That is too far away to chop.")),
  ],
  targets: ["entity", "cell"],
});
