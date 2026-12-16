import * as Arr from "effect/Array";

import { FellsInto } from "../components/FellsInto.ts";
import { Holds } from "../components/Holds.ts";
import { IsFalling } from "../components/IsFalling.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import { Where } from "../components/Where.ts";
import { Yields } from "../components/Yields.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * The actor is felled where it stands: it leaves the world, what it
 * fells into takes its cell, and a new one of each thing it yields, then
 * everything it held, fall into the open cells around it, one to a cell. What
 * finds no open cell is lost.
 */
export const fell: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the fell, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  // These inform, and stop nothing: what is left in its cell, what lands
  // around it, and, one search to a cell around it, which cells are open. A
  // check that fails is nothing left, nothing yielded, or a cell that is not
  // open.
  const leaves = ctx.read(command.actorId, FellsInto);

  const fellsInto = Check.set(leaves);

  const yielded = ctx.read(command.actorId, Yields);

  const yields = Check.set(yielded);

  const around = Arr.map(Cell.around(command.cell), (cell) =>
    Check.none(Space.search(ctx, [cell], IsObstacle, []))
  );

  const open = Arr.flatMap(around, (check) =>
    check.passed ? check.search.cells : []
  );

  const held = ctx.read(command.actorId, Holds).found;

  ctx.unset(command.actorId, IsInWorld);

  if (leaves.found !== null) {
    ctx.create(leaves.found, { where: command.cell });
  }

  const landing = [
    ...Arr.map(yielded.found ?? [], (prefab) => ({ prefab })),
    ...Arr.map(held ?? [], (entityId) => ({ entityId })),
  ];

  for (const [thing, cell] of Arr.zip(landing, open)) {
    if ("prefab" in thing) {
      ctx.create(thing.prefab, { isFalling: true, where: cell });
    } else {
      ctx.set(thing.entityId, IsInWorld, true);
      ctx.set(thing.entityId, Where, cell);
      ctx.set(thing.entityId, IsFalling, true);
    }
  }

  if (held !== null) {
    ctx.set(command.actorId, Holds, []);
  }

  return { checks: [inWorld, where, fellsInto, yields, ...around] };
};
