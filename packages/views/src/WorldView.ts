import * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as Schema from "effect/Schema";

import { entitiesWord } from "./internal/words.ts";

/**
 * The world as data: every entity in a region at a moment, or in the whole
 * world, as it is stored, oldest first, a walking entity at the end of its
 * walk with its `walk`, and the sequence number of the last event they
 * include.
 */
export const WorldView = Schema.Struct({
  cursor: Event.Seq,
  entities: Schema.Array(Entity.Entity),
});

/** The data in one sentence: how many entities, and as of which event. */
export const text = (seen: typeof WorldView.Type) =>
  `${entitiesWord(seen.entities.length)}, as of event ${seen.cursor}.`;
