import * as Arr from "effect/Array";

import { IsSmall } from "../components/IsSmall.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * When something lands in a small thing's cell, the small thing is told to be
 * squashed there. Whether it can be is for the squash to say.
 */
export const Small = Reaction.make(
  "Small",
  IsSmall,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const landed = Arr.some(Space.landings(ctx, event), (landing) =>
      Cell.equals(landing.cell, here)
    );

    if (landed) {
      ctx.enqueue({ action: "squash", actorId: entityId, cell: here });
    }
  }
);
