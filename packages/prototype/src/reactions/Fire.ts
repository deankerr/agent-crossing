import * as Arr from "effect/Array";

import { IsFire } from "../components/IsFire.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * When something arrives or lands one step from a fire, it is told to cook
 * there. Whether it can be cooked is for the cook to say.
 */
export const Fire = Reaction.make(
  "Fire",
  IsFire,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const beside = Arr.filter(
      [...Space.arrivals(ctx, event), ...Space.landings(ctx, event)],
      (arrival) => Cell.isOneStep(arrival.cell, here)
    );

    for (const arrival of beside) {
      ctx.enqueue({
        action: "cook",
        actorId: arrival.entityId,
        cell: arrival.cell,
      });
    }
  }
);
