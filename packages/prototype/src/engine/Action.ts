import * as Option from "effect/Option";
import type * as Schema from "effect/Schema";

import * as Cast from "./Cast.ts";
import type * as Event from "./Event.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

/**
 * Something that is asked for from outside the world. The input names an
 * entity for each of the action's roles. The action is given them with the
 * components its roles ask for, and says what happened or why it refuses: it
 * changes nothing itself. Each action has a file of its own under `actions/`,
 * and none is named here.
 */
export const make = <Parsed>(
  name: string,
  roles: Schema.ConstraintDecoder<Parsed>,
  run: (world: State, cast: Parsed) => typeof Event.Outcome.Type
) => ({
  name,
  run: (world: State, input: typeof Cast.Ids.Type) =>
    Option.match(Cast.parse(world, roles, input), {
      onNone: () => ({ refused: "nothing named can do this" }),
      onSome: (cast) => run(world, cast),
    }),
});
