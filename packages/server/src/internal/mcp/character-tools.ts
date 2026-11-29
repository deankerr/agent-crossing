import * as View from "@agent-crossing/views/View";
import * as Cell from "@agent-crossing/world/Cell";
import * as Command from "@agent-crossing/world/Command";
import type * as Entity from "@agent-crossing/world/Entity";
import * as Walk from "@agent-crossing/world/Walk";
import * as Toolkit from "effect/ai/Toolkit";
import * as Effect from "effect/Effect";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";

import * as WorldClient from "../../WorldClient.ts";
import { editing } from "./edit.ts";
import { asTool, editTool, queryTool } from "./tool.ts";

const look = queryTool("look", {
  description: asTool(View.Look).description,
});

const walkTo = editTool(
  "walk_to",
  {
    description: `Starts walking to a cell by the shortest path, one step of ${Walk.STEP_MS} ms to a cell north, south, east or west, around obstacles and through places you may be. A walk begins from where you are now, even partway through another walk, which it replaces. The result says how long the walk takes and shows a map of it; refused if no path leads there.`,
    parameters: Schema.Struct({
      cell: Cell.Cell.annotate({ description: "The cell to walk to." }),
    }),
  },
  { destructive: false, idempotent: false }
);

const toolkit = Toolkit.make(look, walkTo);

const handlers = (character: typeof Entity.Id.Type) =>
  Effect.gen(function* () {
    const world = yield* WorldClient.WorldClient;
    const edit = yield* editing;

    return toolkit.of({
      look: () => world.view(View.Look.make({ character })),
      walk_to: ({ cell }) =>
        edit(
          Result.succeed(
            Command.WalkEntity.make({ entity: character, to: cell })
          )
        ),
    });
  });

/**
 * The two tools of one character: `look`, the character's view, and
 * `walk_to`, its walk, each for the character the endpoint is for.
 */
export const CharacterTools = { handlers, toolkit };
