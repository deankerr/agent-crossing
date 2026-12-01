import * as Schema from "effect/Schema";

import * as Action from "./Action.ts";

/**
 * One thing the world will do by itself: at this tick, run this action with
 * this input. It names the action and does not hold it, as Rivet's schedule
 * does.
 */
export const Entry = Schema.Struct({
  action: Schema.String,
  at: Schema.Finite,
  input: Action.Input,
});
