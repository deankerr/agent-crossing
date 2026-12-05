import * as Arr from "effect/Array";

import { IsDeepLiquid } from "../components/IsDeepLiquid.ts";
import { Where } from "../components/Where.ts";
import * as Event from "../engine/Event.ts";
import * as System from "../engine/System.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/**
 * When something comes to a deep liquid's cell, it is told to sink there.
 * Whether it can be sunk is for the sink to say.
 */
export const DeepLiquid = System.make(
  "DeepLiquid",
  IsDeepLiquid,
  (ctx, { entityId, event }) => {
    const world = ctx.world();
    const here = World.read(world, World.get(world, entityId), Where);

    if (here === undefined) {
      return;
    }

    const arrived = Arr.filter(Event.arrivals(event), (arrival) =>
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
