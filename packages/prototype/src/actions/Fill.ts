import { HasShovel } from "../components/HasShovel.ts";
import { IsHole } from "../components/IsHole.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor fills a cell one step away with a shovel: every hole there
 * leaves the world.
 */
export const fill: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the fill, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const shovel = Check.set(ctx.read(command.actorId, HasShovel));

  if (!shovel.passed) {
    return { checks: [inWorld, shovel] };
  }

  const from = Check.oneStepFrom(
    ctx.read(command.actorId, Where),
    command.cell
  );

  if (!from.passed) {
    return { checks: [inWorld, shovel, from] };
  }

  const hole = Check.some(Space.search(ctx, [command.cell], IsHole, []));

  if (!hole.passed) {
    return { checks: [inWorld, shovel, from, hole] };
  }

  for (const entry of Check.found(hole.search)) {
    ctx.unset(entry.entityId, IsInWorld);
  }

  return { checks: [inWorld, shovel, from, hole] };
};
