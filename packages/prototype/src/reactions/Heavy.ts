import * as Arr from "effect/Array";

import { IsHeavy } from "../components/IsHeavy.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";
import * as Space from "../Space.ts";

/**
 * When a heavy thing lands, it is told to bounce there. Whether it can, and
 * where to, is for the bounce to say.
 */
export const Heavy = Reaction.make(
  "Heavy",
  IsHeavy,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const landed = Arr.some(
      Space.landings(ctx, event),
      (landing) => landing.entityId === entityId
    );

    if (landed) {
      ctx.enqueue({ action: "bounce", actorId: entityId, cell: here });
    }
  }
);
