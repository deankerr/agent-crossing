import * as Arr from "effect/Array";

import { IsCookable } from "../components/IsCookable.ts";
import { IsCooked } from "../components/IsCooked.ts";
import { IsFire } from "../components/IsFire.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Cell from "../primitives/Cell.ts";

/** The actor is cooked when a fire is one step from its cell. */
export const cook: Action.Action = (ctx, command) => {
  const inWorld = ctx.read(command.actorId, IsInWorld);

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the cook, and not an error.
  if (inWorld.found === null) {
    return {
      debug: { fires: [], reason: "not in the world" },
      involved: [inWorld],
    };
  }

  const where = ctx.read(command.actorId, Where);

  if (where.found === null || !Cell.equals(where.found, command.cell)) {
    return {
      debug: { fires: [], reason: "not in that cell" },
      involved: [where],
    };
  }

  const fires = Arr.filter(ctx.having(IsFire), (id) => {
    const there = ctx.read(id, Where).found;

    return there !== null && Cell.isOneStep(there, command.cell);
  });

  const cited = Arr.map(fires, (id) => ctx.read(id, IsFire));

  if (!Arr.isArrayNonEmpty(cited)) {
    return { debug: { fires, reason: "no fire beside" }, involved: [] };
  }

  const cookable = ctx.read(command.actorId, IsCookable);

  if (cookable.found === null) {
    return {
      debug: { fires, reason: "cannot be cooked" },
      involved: [cookable, ...cited],
    };
  }

  const cooked = ctx.read(command.actorId, IsCooked);

  if (cooked.found !== null) {
    return {
      debug: { fires, reason: "already cooked" },
      involved: [cooked, ...cited],
    };
  }

  ctx.set(command.actorId, IsCooked, true);

  return { debug: { fires, reason: "cooked" }, involved: cited };
};
