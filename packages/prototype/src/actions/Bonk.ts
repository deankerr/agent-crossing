import { HasWelt } from "../components/HasWelt.ts";
import { IsHeavy } from "../components/IsHeavy.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor is bonked when it shares its cell with something heavy: it gets a
 * welt.
 */
export const bonk: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the bonk, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const there = Check.some(
    Space.search(ctx, [command.cell], IsHeavy, [command.actorId])
  );

  if (!there.passed) {
    return { checks: [inWorld, where, there] };
  }

  ctx.set(command.actorId, HasWelt, true);

  return { checks: [inWorld, where, there] };
};
