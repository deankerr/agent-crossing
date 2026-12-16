import { IsCharacter } from "../components/IsCharacter.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { IsTrampleable } from "../components/IsTrampleable.ts";
import { IsTrampled } from "../components/IsTrampled.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor, something trampleable, is trampled when it shares its cell with
 * a character.
 */
export const trample: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the trample, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const trampleable = Check.set(ctx.read(command.actorId, IsTrampleable));

  if (!trampleable.passed) {
    return { checks: [inWorld, where, trampleable] };
  }

  const there = Check.some(
    Space.search(ctx, [command.cell], IsCharacter, [command.actorId])
  );

  if (!there.passed) {
    return { checks: [inWorld, where, trampleable, there] };
  }

  const trampled = Check.unset(ctx.read(command.actorId, IsTrampled));

  if (!trampled.passed) {
    return { checks: [inWorld, where, trampleable, there, trampled] };
  }

  ctx.set(command.actorId, IsTrampled, true);

  return { checks: [inWorld, where, trampleable, there, trampled] };
};
