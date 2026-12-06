import * as Schema from "effect/Schema";

import * as Check from "./Check.ts";
import * as Command from "./Command.ts";
import * as World from "./World.ts";

/**
 * One change an action made: the value the component had (`null` when not
 * set), and the value it became (`null` when unset).
 */
export const Change = Schema.Struct({
  ...World.Change.fields,
  found: Schema.Json,
});

/**
 * What one command gave: an id that never repeats, the command, every change
 * its action made, and every check it made.
 */
export const Event = Schema.Struct({
  changes: Schema.Array(Change),
  checks: Schema.Array(Check.Check),
  command: Command.Command,
  id: Schema.Finite,
});
