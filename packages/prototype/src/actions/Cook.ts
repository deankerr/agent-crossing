import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import { IsCookable } from "../components/IsCookable.ts";
import { IsCooked } from "../components/IsCooked.ts";
import { IsFire } from "../components/IsFire.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Event from "../engine/Event.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/** The actor is cooked when a fire is one step from its cell. */
export const cook: Action.Action = (ctx, command) => {
  const world = ctx.world();
  const actor = World.known(world, command.actorId);

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the cook, and not an error.
  if (!World.isIn(world, actor)) {
    return {
      debug: { fires: [], reason: "not in the world" },
      involved: [Event.found(world, actor, IsInWorld)],
    };
  }

  const where = World.read(world, actor, Where);

  if (where === undefined || !Cell.equals(where, command.cell)) {
    return {
      debug: { fires: [], reason: "not in that cell" },
      involved: [Event.found(world, actor, Where)],
    };
  }

  const fires = Arr.filter(Record.values(world.entities), (entity) => {
    const there = World.read(world, entity, Where);

    return (
      World.isIn(world, entity) &&
      World.read(world, entity, IsFire) !== undefined &&
      there !== undefined &&
      Cell.isOneStep(there, command.cell)
    );
  });

  const ids = Arr.map(fires, (entity) => entity.id);
  const cited = Arr.map(fires, (entity) => Event.found(world, entity, IsFire));

  if (!Arr.isArrayNonEmpty(cited)) {
    return { debug: { fires: ids, reason: "no fire beside" }, involved: [] };
  }

  if (World.read(world, actor, IsCookable) === undefined) {
    return {
      debug: { fires: ids, reason: "cannot be cooked" },
      involved: [Event.found(world, actor, IsCookable), ...cited],
    };
  }

  if (World.read(world, actor, IsCooked) !== undefined) {
    return {
      debug: { fires: ids, reason: "already cooked" },
      involved: [Event.found(world, actor, IsCooked), ...cited],
    };
  }

  ctx.set(actor.id, IsCooked, true);

  return { debug: { fires: ids, reason: "cooked" }, involved: cited };
};
