import * as Arr from "effect/Array";

import { IsFalling } from "../components/IsFalling.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";

/**
 * When an event sets something falling, it is told to land in its cell.
 * Whether it can is for the land to say.
 */
export const Falling = Reaction.make(
  "Falling",
  IsFalling,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const fell = Arr.some(
      event.changes,
      (change) =>
        change.entityId === entityId &&
        change.component === IsFalling.name &&
        change.became !== null
    );

    if (fell) {
      ctx.enqueue({ action: "land", actorId: entityId, cell: here });
    }
  }
);
