import * as Arr from "effect/Array";

import { IsCharacter } from "../components/IsCharacter.ts";
import { Where } from "../components/Where.ts";
import * as Reaction from "../engine/Reaction.ts";
import * as Cell from "../primitives/Cell.ts";
import * as Space from "../Space.ts";

/**
 * When something lands in a character's cell, the character is told to be
 * bonked there. Whether it can be is for the bonk to say.
 */
export const Character = Reaction.make(
  "Character",
  IsCharacter,
  (ctx, { entityId, event }) => {
    const here = ctx.read(entityId, Where).found;

    if (here === null) {
      return;
    }

    const landed = Arr.some(Space.landings(ctx, event), (landing) =>
      Cell.equals(landing.cell, here)
    );

    if (landed) {
      ctx.enqueue({ action: "bonk", actorId: entityId, cell: here });
    }
  }
);
