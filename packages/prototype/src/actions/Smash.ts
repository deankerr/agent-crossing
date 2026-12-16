import { BreaksInto } from "../components/BreaksInto.ts";
import { HasSledgehammer } from "../components/HasSledgehammer.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor smashes a cell one step away with a sledgehammer: everything
 * small there leaves the world, and everything there that breaks into
 * something leaves the world, and what it breaks into takes the cell.
 */
export const smash: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the smash, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const sledgehammer = Check.set(ctx.read(command.actorId, HasSledgehammer));

  if (!sledgehammer.passed) {
    return { checks: [inWorld, sledgehammer] };
  }

  const from = Check.oneStepFrom(
    ctx.read(command.actorId, Where),
    command.cell
  );

  if (!from.passed) {
    return { checks: [inWorld, sledgehammer, from] };
  }

  // These inform, and stop nothing: a search that fails is nothing of that
  // sort there.
  const small = Check.some(Space.search(ctx, [command.cell], IsSmall, []));

  const breaks = Check.some(Space.search(ctx, [command.cell], BreaksInto, []));

  for (const entry of Check.found(small.search)) {
    ctx.unset(entry.entityId, IsInWorld);
  }

  for (const entry of Check.found(breaks.search)) {
    ctx.unset(entry.entityId, IsInWorld);

    if (BreaksInto.is(entry.found)) {
      ctx.create(entry.found, { where: command.cell });
    }
  }

  return { checks: [inWorld, sledgehammer, from, small, breaks] };
};
