import { IsCharacter } from "../components/IsCharacter.ts";
import { IsDeepLiquid } from "../components/IsDeepLiquid.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor sinks when it shares its cell with deep liquid: it leaves the
 * world, and keeps the cell it sank in.
 */
export const sink: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the sink, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const there = Check.some(
    Space.search(ctx, [command.cell], IsDeepLiquid, [command.actorId])
  );

  if (!there.passed) {
    return { checks: [inWorld, where, there] };
  }

  const character = Check.unset(ctx.read(command.actorId, IsCharacter));

  if (!character.passed) {
    return { checks: [inWorld, where, there, character] };
  }

  ctx.unset(command.actorId, IsInWorld);

  return { checks: [inWorld, where, there, character] };
};
