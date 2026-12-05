import * as Arr from "effect/Array";

import { IsInWorld } from "../components/IsInWorld.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/** The actor steps one cell north, south, east or west, unless blocked. */
export const move: Action.Action = (ctx, command) => {
  const inWorld = ctx.read(command.actorId, IsInWorld);

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the move, and not an error.
  if (inWorld.found === null) {
    return {
      debug: { considered: [], reason: "not in the world" },
      involved: [inWorld],
    };
  }

  const from = ctx.read(command.actorId, Where);

  if (from.found === null) {
    return { debug: { considered: [], reason: "nowhere" }, involved: [from] };
  }

  if (!Cell.isOneStep(from.found, command.cell)) {
    return {
      debug: { considered: [], reason: "not one step" },
      involved: [from],
    };
  }

  const there = Arr.map(Space.at(ctx, command.cell), (id) =>
    ctx.read(id, IsObstacle)
  );

  const obstacles = Arr.filter(there, (entry) => entry.found !== null);

  const considered = Arr.map(there, (entry) => ({
    id: entry.entityId,
    isObstacle: entry.found !== null,
  }));

  if (Arr.isArrayNonEmpty(obstacles)) {
    return {
      debug: { considered, reason: "blocked" },
      involved: [from, ...obstacles],
    };
  }

  ctx.set(command.actorId, Where, command.cell);

  return { debug: { considered, reason: "moved" }, involved: [] };
};
