import * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as World from "@agent-crossing/world/World";
import * as Schema from "effect/Schema";

import { entitiesWord } from "./internal/words.ts";

/**
 * The whole world as data: every entity as it is stored, oldest first, a
 * walking entity at the end of its walk with its `walk`, and the sequence
 * number of the last event they include.
 */
export const WorldView = Schema.Struct({
  cursor: Event.Seq,
  entities: Schema.Array(Entity.Entity),
});

/** The world as data, as of the event `cursor`. */
export const of = (world: World.World, cursor: typeof Event.Seq.Type) =>
  ({
    cursor,
    entities: World.entities(world),
  }) satisfies typeof WorldView.Type;

/** The world as data in one sentence: how many entities, and as of which event. */
export const text = (seen: typeof WorldView.Type) =>
  `The world holds ${entitiesWord(seen.entities.length)}, as of event ${seen.cursor}.`;
