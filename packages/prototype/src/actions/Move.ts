import * as Arr from "effect/Array";

import { IsInWorld } from "../components/IsInWorld.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Event from "../engine/Event.ts";
import * as Space from "../engine/Space.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/** The actor steps one cell north, south, east or west, unless blocked. */
export const move: Action.Action = (ctx, command) => {
  const world = ctx.world();
  const actor = World.known(world, command.actorId);

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the move, and not an error.
  if (!World.isIn(world, actor)) {
    return {
      debug: { considered: [], reason: "not in the world" },
      involved: [Event.found(world, actor, IsInWorld)],
    };
  }

  const from = World.read(world, actor, Where);

  if (from === undefined) {
    return {
      debug: { considered: [], reason: "nowhere" },
      involved: [Event.found(world, actor, Where)],
    };
  }

  if (!Cell.isOneStep(from, command.cell)) {
    return {
      debug: { considered: [], reason: "not one step" },
      involved: [Event.found(world, actor, Where)],
    };
  }

  const there = Arr.map(Space.entitiesAt(world, command.cell), (id) =>
    World.get(world, id)
  );

  const considered = Arr.map(there, (entity) => ({
    id: entity.id,
    isObstacle: World.read(world, entity, IsObstacle) !== undefined,
  }));

  const obstacles = Arr.filter(
    there,
    (entity) => World.read(world, entity, IsObstacle) !== undefined
  );

  if (Arr.isArrayNonEmpty(obstacles)) {
    return {
      debug: { considered, reason: "blocked" },
      involved: [
        Event.found(world, actor, Where),
        ...Arr.map(obstacles, (entity) =>
          Event.found(world, entity, IsObstacle)
        ),
      ],
    };
  }

  ctx.set(actor.id, Where, command.cell);

  return { debug: { considered, reason: "moved" }, involved: [] };
};
