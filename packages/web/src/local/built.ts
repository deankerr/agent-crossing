import * as Command from "@agent-crossing/world/Command";
import * as Refusal from "@agent-crossing/world/Refusal";
import * as World from "@agent-crossing/world/World";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";

/** One command to build a local world, and what it lays, to name a refusal. */
export interface Step {
  readonly laying: string;
  readonly command: typeof Command.Command.Type;
}

const BUILT_AT = 0;

const encodeRefusal = Schema.encodeOption(
  Schema.fromJsonString(Refusal.Refusal)
);

const told = (refusal: typeof Refusal.Refusal.Type) =>
  Option.getOrElse(encodeRefusal(refusal), () => refusal._tag);

/**
 * A world built from nothing by these commands, decided under the real
 * rules, or the first refusal, naming what it would have laid.
 */
export const built = (steps: Iterable<Step>) => {
  let world = World.empty;

  for (const { command, laying } of steps) {
    const decided = Command.decide(world, command, BUILT_AT);

    if (Result.isFailure(decided)) {
      return Result.fail(
        `The world refused ${laying}: ${told(decided.failure)}`
      );
    }

    world = World.applyAll(world, decided.success);
  }

  return Result.succeed(world);
};
