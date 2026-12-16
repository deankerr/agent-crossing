import * as Arr from "effect/Array";

import { HasShovel } from "../components/HasShovel.ts";
import { Holds } from "../components/Holds.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor digs a cell one step away with a shovel. Everything rooted there
 * goes into the actor's pockets, out of the world, and a hole is left. With
 * nothing rooted there, it digs a hole only in a cell with nothing in it.
 */
export const dig: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the dig, and not an error.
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

  // This informs, and stops nothing: it decides what the dig does.
  const rooted = Check.some(Space.search(ctx, [command.cell], IsRooted, []));

  if (rooted.passed) {
    const dug = Check.found(rooted.search);

    const held = ctx.read(command.actorId, Holds).found ?? [];

    for (const entry of dug) {
      ctx.unset(entry.entityId, IsInWorld);
    }

    ctx.set(command.actorId, Holds, [
      ...held,
      ...Arr.map(dug, (entry) => entry.entityId),
    ]);
    ctx.create("hole", { where: command.cell });

    return { checks: [inWorld, shovel, from, rooted] };
  }

  const empty = Check.none(Space.search(ctx, [command.cell], IsInWorld, []));

  if (!empty.passed) {
    return { checks: [inWorld, shovel, from, rooted, empty] };
  }

  ctx.create("hole", { where: command.cell });

  return { checks: [inWorld, shovel, from, rooted, empty] };
};
