import { IsInWorld } from "../components/IsInWorld.ts";
import { Message } from "../components/Message.ts";
import { Where } from "../components/Where.ts";
import type * as Action from "../engine/Action.ts";
import * as Check from "../engine/Check.ts";
import * as Space from "../Space.ts";

/**
 * The actor reads what is written on the things in a cell one step away. It
 * changes nothing: what was read is in the search's entries.
 */
export const read: Action.Action = (ctx, command) => {
  const inWorld = Check.set(ctx.read(command.actorId, IsInWorld));

  // Something else may have taken the actor out of the world before this
  // command's turn came. That is an outcome of the read, and not an error.
  if (!inWorld.passed) {
    return { checks: [inWorld] };
  }

  const from = Check.oneStepFrom(
    ctx.read(command.actorId, Where),
    command.cell
  );

  if (!from.passed) {
    return { checks: [inWorld, from] };
  }

  const message = Check.some(Space.search(ctx, [command.cell], Message, []));

  return { checks: [inWorld, from, message] };
};
