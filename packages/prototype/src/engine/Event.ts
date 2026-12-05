import * as Schema from "effect/Schema";

import * as Entity from "../primitives/Entity.ts";
import * as Command from "./Command.ts";

/**
 * One piece of component state that took part in a command: the value it
 * had (`null` when not set) and, only when it was changed, the value it
 * became (`null` when unset).
 */
export const Involved = Schema.Struct({
  became: Schema.optionalKey(Schema.Json),
  component: Schema.String,
  entityId: Entity.Id,
  found: Schema.Json,
});

/**
 * What one command gave: an id that never repeats, the command, the state
 * that took part, and the action's own working, for developers only.
 */
export const Event = Schema.Struct({
  command: Command.Command,
  debug: Schema.Json,
  id: Schema.Finite,
  involved: Schema.Array(Involved),
});
