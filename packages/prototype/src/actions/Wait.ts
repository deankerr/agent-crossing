import * as Action from "../Action.ts";
import * as World from "../World.ts";

/** Do nothing, and let a tick go by. */
export const Wait = Action.make("wait", (world, input) => {
  const subject = World.find(world, input.subject);

  return subject === undefined
    ? Action.missing
    : { events: [{ changes: [], objects: [], subject, verb: "wait" }] };
});
