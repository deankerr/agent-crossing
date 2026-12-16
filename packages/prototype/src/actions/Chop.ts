import * as Arr from "effect/Array";

import { HasAxe } from "../components/HasAxe.ts";
import { HitPoints } from "../components/HitPoints.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor chops at a cell one step away with an axe: every plant there with
 * a hit point left loses one. An axe harms nothing else.
 */
export const chop: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the chop, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const axe = Check.set(ctx.read(command.actorId, HasAxe));

  if (!axe.passed) {
    return { checks: [inWorld, axe] };
  }

  const from = Check.oneStepFrom(
    ctx.read(command.actorId, Where),
    command.cell
  );

  if (!from.passed) {
    return { checks: [inWorld, axe, from] };
  }

  const plants = Space.search(ctx, [command.cell], IsFlora, []);

  const flora = Check.some(plants);

  if (!flora.passed) {
    return { checks: [inWorld, axe, from, flora] };
  }

  const searched = Space.search(ctx, [command.cell], HitPoints, []);

  const there = Check.some(searched);

  if (!there.passed) {
    return { checks: [inWorld, axe, from, flora, there] };
  }

  const planted = Arr.map(Check.found(plants), (entry) => entry.entityId);

  for (const entry of searched.entries) {
    if (
      entry.found !== null &&
      entry.found >= 1 &&
      Arr.contains(planted, entry.entityId)
    ) {
      ctx.set(entry.entityId, HitPoints, entry.found - 1);
    }
  }

  return { checks: [inWorld, axe, from, flora, there] };
};
