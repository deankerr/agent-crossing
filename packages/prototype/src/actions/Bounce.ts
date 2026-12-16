import * as Arr from "effect/Array";

import { IsCharacter } from "../components/IsCharacter.ts";
import { IsFalling } from "../components/IsFalling.ts";
import { IsInWorld } from "../components/IsInWorld.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * The actor bounces off a character it shares its cell with: it falls again
 * into the first cell one step away that holds no obstacle. With no such
 * cell, it stays.
 */
export const bounce: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the bounce, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const where = Check.equals(ctx.read(command.actorId, Where), command.cell);

  if (!where.passed) {
    return { checks: [inWorld, where] };
  }

  const character = Check.some(
    Space.search(ctx, [command.cell], IsCharacter, [command.actorId])
  );

  if (!character.passed) {
    return { checks: [inWorld, where, character] };
  }

  // These inform, and stop nothing: one search to a cell one step away, and
  // a check that fails is a cell that is not open.
  const steps = Arr.map(Cell.oneStepFrom(command.cell), (cell) =>
    Check.none(Space.search(ctx, [cell], IsObstacle, []))
  );

  const open = Arr.flatMap(steps, (check) =>
    check.passed ? check.search.cells : []
  );

  const [to] = open;

  if (to !== undefined) {
    ctx.set(command.actorId, Where, to);
    ctx.set(command.actorId, IsFalling, true);
  }

  return { checks: [inWorld, where, character, ...steps] };
};
