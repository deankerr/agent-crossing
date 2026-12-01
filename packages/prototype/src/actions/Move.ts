import * as Action from "../Action.ts";
import * as Cell from "../Cell.ts";
import { Where } from "../components/Where.ts";
import * as World from "../World.ts";

/** Step to a cell that touches your own and has nothing at it. */
export const Move = Action.make("move", (world, input) => {
  const subject = World.find(world, input.subject);
  const from = subject === undefined ? undefined : World.cellOf(world, subject);
  const { cell } = input;

  if (subject === undefined || from === undefined || cell === undefined) {
    return Action.missing;
  }

  if (!Cell.touches(from, cell)) {
    return { refused: "too far" };
  }

  if (World.entitiesAt(world, cell).length > 0) {
    return { refused: "something is there" };
  }

  return {
    events: [
      {
        changes: [{ component: Where.name, entity: subject.id, set: cell }],
        objects: [],
        subject,
        verb: "move",
      },
    ],
  };
});
