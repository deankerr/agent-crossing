import type * as Check from "./Check.ts";
import type * as Command from "./Command.ts";
import type * as Context from "./Context.ts";

/**
 * What a command names: called with the command taken from the queue. It
 * gives every check it made; the engine records every change it makes.
 */
export type Action = (
  ctx: Context.Acting,
  command: typeof Command.Command.Type
) => {
  readonly checks: readonly (typeof Check.Check.Type)[];
};
