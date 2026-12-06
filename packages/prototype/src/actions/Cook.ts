import { IsCookable } from "../components/IsCookable.ts";
import { IsCooked } from "../components/IsCooked.ts";
import { IsFire } from "../components/IsFire.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/** The actor is cooked when a fire is one step from its cell. */
export const cook: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the cook, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const beside = Check.some(
    Space.search(ctx, Cell.oneStepFrom(command.cell), IsFire, [])
  );

  if (!beside.passed) {
    return { checks: [inWorld, where, beside] };
  }

  const cookable = Check.set(ctx.read(command.actorId, IsCookable));

  if (!cookable.passed) {
    return { checks: [inWorld, where, beside, cookable] };
  }

  const cooked = Check.unset(ctx.read(command.actorId, IsCooked));

  if (!cooked.passed) {
    return { checks: [inWorld, where, beside, cookable, cooked] };
  }

  ctx.set(command.actorId, IsCooked, true);

  return { checks: [inWorld, where, beside, cookable, cooked] };
};
