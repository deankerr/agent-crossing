import * as Arr from "effect/Array";

import { IsFire } from "../components/IsFire.ts";
import { Where } from "../components/Where.ts";
import * as System from "../engine/System.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * When something comes to a cell one step from a fire, it is told to cook
 * there. Whether it can be cooked is for the cook to say.
 */
export const Fire = System.make("Fire", IsFire, (ctx, { entityId, event }) => {
  const here = ctx.read(entityId, Where).found;

  if (here === null) {
    return;
  }

  const beside = Arr.filter(Space.arrivals(event), (arrival) =>
    Cell.isOneStep(arrival.cell, here)
  );

  for (const arrival of beside) {
    ctx.enqueue({
      action: "cook",
      actorId: arrival.entityId,
      cell: arrival.cell,
      issuer: { entityId, system: "Fire" },
      respondsTo: event.id,
    });
  }
});
