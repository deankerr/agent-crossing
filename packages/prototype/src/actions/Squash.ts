import { IsHeavy } from "../components/IsHeavy.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor, something small, is squashed when it shares its cell with
 * something heavy: it leaves the world, and keeps the cell it was in.
 */
export const squash: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the squash, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const small = Check.set(ctx.read(command.actorId, IsSmall));

  if (!small.passed) {
    return { checks: [inWorld, where, small] };
  }

  const there = Check.some(
    Space.search(ctx, [command.cell], IsHeavy, [command.actorId])
  );

  if (!there.passed) {
    return { checks: [inWorld, where, small, there] };
  }

  ctx.unset(command.actorId, IsInWorld);

  return { checks: [inWorld, where, small, there] };
};
