import * as Arr from "effect/Array";

import { HitPoints as Points } from "../components/HitPoints.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";

/**
 * When an event brings its own hit points to zero, it is told to fell there.
 * Whether it can be felled is for the fell to say.
 */
export const HitPoints = Reaction.make(
  "HitPoints",
  Points,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const spent = Arr.some(
      event.changes,
      (change) =>
        change.entityId === entityId &&
        change.component === Points.name &&
        change.became === 0
    );

    if (spent) {
      ctx.enqueue({ action: "fell", actorId: entityId, cell: here });
    }
  }
);
