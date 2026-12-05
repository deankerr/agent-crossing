import * as Schema from "effect/Schema";

import * as Cast from "./Cast.ts";
import * as Change from "./Change.ts";
import * as Send from "./Send.ts";
import * as SimAction from "./SimAction.ts";

/**
 * One effect that happened: the cause that gave it, with its full cast,
 * the effect with its cast and data, the changes it made, and the numbers
 * of the actions it queued. An effect with no cause is a refusal, given
 * when the doer of an action lacked what it needs.
 */
export const Event = Schema.Struct({
  cause: Schema.optionalKey(
    Schema.Struct({ cast: Cast.Ids, name: Schema.String })
  ),
  changes: Schema.Array(Change.Change),
  effect: Schema.Struct({
    cast: Cast.Ids,
    data: Send.Data,
    name: Schema.String,
  }),
  sends: Schema.Array(Schema.Finite),
});

/**
 * An action as it was performed, with every event it gave, in order. None
 * means nothing happened.
 */
export const Performed = Schema.Struct({
  ...SimAction.Action.fields,
  events: Schema.Array(Event),
});
