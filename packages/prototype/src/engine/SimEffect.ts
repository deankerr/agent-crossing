import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

import * as Cast from "./Cast.ts";
import type * as Change from "./Change.ts";
import type * as Send from "./Send.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

/**
 * What happens. An effect asks only that its roles and its data parse,
 * against the world as it is; its data schema is given the world, to ask
 * for a prefab it knows. It gives the changes to make, and may send further
 * actions. Only an effect changes the world. Each effect has a file of its
 * own under `effects/`, and none is named here.
 */
export const make = <Parsed, Data>(effect: {
  readonly data: (world: State) => Schema.ConstraintDecoder<Data>;
  readonly name: string;
  readonly roles: Cast.Roles<Parsed>;
  readonly run: (
    world: State,
    cast: Parsed,
    data: Data
  ) => {
    readonly changes: readonly (typeof Change.Change.Type)[];
    readonly sends: readonly (typeof Send.OfAction.Type)[];
  };
}) => ({
  name: effect.name,

  /** Runs the effect for the cast and data, if both parse. */
  resolve: (world: State, send: typeof Send.OfEffect.Type) =>
    Option.flatMap(Cast.parse(world, effect.roles, send.cast), (cast) =>
      Option.map(Schema.decodeOption(effect.data(world))(send.data), (data) =>
        effect.run(world, cast, data)
      )
    ),

  /** The effect as a cause sends it. */
  send: (
    cast: typeof Send.OfEffect.Type.cast,
    data: typeof Send.OfEffect.Type.data
  ) => ({ cast, data, effect: effect.name }),
});
