import { Where } from "../components/Where.ts";
import * as Action from "../engine/Action.ts";
import * as Space from "../engine/Space.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/** Step to a cell that touches your own and has nothing at it. */
export const Move = Action.make("move", (world, input) => {
  const subject = World.find(world, input.subject);
  const from = subject === undefined ? undefined : Space.cellOf(world, subject);
  const { cell } = input;

  if (subject === undefined || from === undefined || cell === undefined) {
    return Action.missing;
  }

  if (!Cell.touches(from, cell)) {
    return { refused: "too far" };
  }

  if (Space.entitiesAt(world, cell).length > 0) {
    return { refused: "something is there" };
  }

  return {
    events: [
      {
        changes: [{ component: Where.name, entity: subject.id, set: cell }],
        detail: `to ${cell.x},${cell.y}`,
        objects: [],
        subject,
        verb: "move",
      },
    ],
  };
});
