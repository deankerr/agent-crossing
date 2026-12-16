import { IsFalling } from "../components/IsFalling.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";

/** The actor, falling into its cell, lands there: it is no longer falling. */
export const land: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the land, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const falling = Check.set(ctx.read(command.actorId, IsFalling));

  if (!falling.passed) {
    return { checks: [inWorld, where, falling] };
  }

  ctx.unset(command.actorId, IsFalling);

  return { checks: [inWorld, where, falling] };
};
