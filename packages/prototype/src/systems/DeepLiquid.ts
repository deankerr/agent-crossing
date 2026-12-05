import * as Arr from "effect/Array";

import { IsDeepLiquid } from "../components/IsDeepLiquid.ts";
import { Where } from "../components/Where.ts";
import * as System from "../engine/System.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * When something comes to a deep liquid's cell, it is told to sink there.
 * Whether it can be sunk is for the sink to say.
 */
export const DeepLiquid = System.make(
  "DeepLiquid",
  IsDeepLiquid,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const arrived = Arr.filter(Space.arrivals(event), (arrival) =>
      Cell.equals(arrival.cell, here)
    );

    for (const arrival of arrived) {
      ctx.enqueue({
        action: "sink",
        actorId: arrival.entityId,
        cell: here,
        issuer: { entityId, system: "DeepLiquid" },
        respondsTo: event.id,
      });
    }
  }
);
