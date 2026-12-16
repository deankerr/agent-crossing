import * as Arr from "effect/Array";

import { IsTrampleable } from "../components/IsTrampleable.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * When something arrives in a trampleable thing's cell, the thing is told to
 * be trampled there. Whether it can be is for the trample to say.
 */
export const Trampleable = Reaction.make(
  "Trampleable",
  IsTrampleable,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const arrived = Arr.some(Space.arrivals(ctx, event), (arrival) =>
      Cell.equals(arrival.cell, here)
    );

    if (arrived) {
      ctx.enqueue({ action: "trample", actorId: entityId, cell: here });
    }
  }
);
