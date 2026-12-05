import * as Arr from "effect/Array";

import { IsCharacter } from "../components/IsCharacter.ts";
import { IsDeepLiquid } from "../components/IsDeepLiquid.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * The actor sinks when it shares its cell with deep liquid: it leaves the
 * world, and keeps the cell it sank in.
 */
export const sink: Action.Action = (ctx, command) => {
  const inWorld = ctx.read(command.actorId, IsInWorld);

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the sink, and not an error.
  if (inWorld.found === null) {
    return {
      debug: { considered: [], reason: "not in the world" },
      involved: [inWorld],
    };
  }

  const where = ctx.read(command.actorId, Where);

  if (where.found === null || !Cell.equals(where.found, command.cell)) {
    return {
      debug: { considered: [], reason: "not in that cell" },
      involved: [where],
    };
  }

  const others = Arr.map(
    Arr.filter(Space.at(ctx, command.cell), (id) => id !== command.actorId),
    (id) => ctx.read(id, IsDeepLiquid)
  );

  const liquids = Arr.filter(others, (entry) => entry.found !== null);

  const considered = Arr.map(others, (entry) => ({
    id: entry.entityId,
    isDeepLiquid: entry.found !== null,
  }));

  if (!Arr.isArrayNonEmpty(liquids)) {
    return {
      debug: { considered, reason: "no deep liquid there" },
      involved: [],
    };
  }

  const character = ctx.read(command.actorId, IsCharacter);

  if (character.found !== null) {
    return {
      debug: { considered, reason: "cannot be sunk" },
      involved: [character, ...liquids],
    };
  }

  ctx.unset(command.actorId, IsInWorld);

  return { debug: { considered, reason: "sank" }, involved: liquids };
};
