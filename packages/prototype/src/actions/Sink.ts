import * as Arr from "effect/Array";

import { IsCharacter } from "../components/IsCharacter.ts";
import { IsDeepLiquid } from "../components/IsDeepLiquid.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Event from "../engine/Event.ts";
import * as Space from "../engine/Space.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/**
 * The actor sinks when it shares its cell with deep liquid: it leaves the
 * world, and keeps the cell it sank in.
 */
export const sink: Action.Action = (ctx, command) => {
  const world = ctx.world();
  const actor = World.known(world, command.actorId);

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the sink, and not an error.
  if (!World.isIn(world, actor)) {
    return {
      debug: { considered: [], reason: "not in the world" },
      involved: [Event.found(world, actor, IsInWorld)],
    };
  }

  const where = World.read(world, actor, Where);

  if (where === undefined || !Cell.equals(where, command.cell)) {
    return {
      debug: { considered: [], reason: "not in that cell" },
      involved: [Event.found(world, actor, Where)],
    };
  }

  const others = Arr.map(
    Arr.filter(Space.entitiesAt(world, command.cell), (id) => id !== actor.id),
    (id) => World.get(world, id)
  );

  const considered = Arr.map(others, (entity) => ({
    id: entity.id,
    isDeepLiquid: World.read(world, entity, IsDeepLiquid) !== undefined,
  }));

  const liquids = Arr.map(
    Arr.filter(
      others,
      (entity) => World.read(world, entity, IsDeepLiquid) !== undefined
    ),
    (entity) => Event.found(world, entity, IsDeepLiquid)
  );

  if (!Arr.isArrayNonEmpty(liquids)) {
    return {
      debug: { considered, reason: "no deep liquid there" },
      involved: [],
    };
  }

  if (World.read(world, actor, IsCharacter) !== undefined) {
    return {
      debug: { considered, reason: "cannot be sunk" },
      involved: [Event.found(world, actor, IsCharacter), ...liquids],
    };
  }

  ctx.unset(actor.id, IsInWorld);

  return { debug: { considered, reason: "sank" }, involved: liquids };
};
