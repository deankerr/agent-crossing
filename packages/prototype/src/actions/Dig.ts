import * as Schema from "effect/Schema";

import { HasShovel } from "../components/HasShovel.ts";
import { refuse } from "../effects/Refuse.ts";
import * as SimAction from "../engine/SimAction.ts";

/** Dig something up, or whatever is in a cell, with a shovel. */
export const Dig = SimAction.make({
  automatic: false,
  data: Schema.Struct({}),
  name: "dig",
  requirements: [
    SimAction.has(HasShovel, refuse("You need a shovel to dig.")),
    SimAction.withinReach(refuse("That is too far away to dig.")),
  ],
  targets: ["entity", "cell"],
});
