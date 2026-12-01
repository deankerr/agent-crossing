import * as Cell from "@agent-crossing/world/Cell";
import type * as Entity from "@agent-crossing/world/Entity";
import * as Arr from "effect/Array";

/** What a character's MCP server says on connecting. */
export const characterInstructions = (character: typeof Entity.Id.Type) =>
  Arr.join(
    [
      `You are the character ${character} in Agent Crossing, a shared grid world.`,
      `Cells are named x,y and given as {"x":8,"y":5}. x grows east and y grows south, from -${Cell.LIMIT} to ${Cell.LIMIT}.`,
      "look shows what is around you now.",
      "walk_to starts a walk to a cell. A walk takes time, and the reply says how long.",
      "shake shakes an entity beside you that bears something, such as a fruit tree, so that what has grown on it falls.",
      "When the walk ends you receive an arrived event, if your harness supports MCP Events; otherwise look again.",
    ],
    "\n\n"
  );
