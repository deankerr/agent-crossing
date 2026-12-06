import { IsInWorld } from "../components/IsInWorld.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/** The actor steps one cell north, south, east or west, unless blocked. */
export const move: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the move, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const from = Check.oneStepFrom(
    ctx.read(command.actorId, Where),
    command.cell
  );

  if (!from.passed) {
    return { checks: [inWorld, from] };
  }

  const there = Check.none(Space.search(ctx, [command.cell], IsObstacle, []));

  if (!there.passed) {
    return { checks: [inWorld, from, there] };
  }

  ctx.set(command.actorId, Where, command.cell);

  return { checks: [inWorld, from, there] };
};
