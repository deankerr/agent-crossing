import type * as Schema from "effect/Schema";

import type * as Command from "./Command.ts";
import type * as Context from "./Context.ts";
import type * as Event from "./Event.ts";

/**
 * What a command names: called with the command taken from the queue. It
 * gives its own working as `debug`, and as `involved` only the state it read
 * and left alone; the engine records every change it makes.
 */
export type Action = (
  ctx: Context.Context,
  command: typeof Command.Command.Type
) => {
  readonly debug: Schema.Json;
  readonly involved: readonly (typeof Event.Involved.Type)[];
};
