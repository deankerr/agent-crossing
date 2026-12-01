import { Name } from "../components/Name.ts";
import { Produces } from "../components/Produces.ts";
import { Producing } from "../components/Producing.ts";
import { Where } from "../components/Where.ts";
import * as Action from "../engine/Action.ts";
import * as World from "../engine/World.ts";

/**
 * An edit: a new entity of a prefab appears at a cell, and nobody put it
 * there. What produces starts on its first lot.
 */
export const Place = Action.make("place", (world, { cell, name, prefab }) => {
  if (cell === undefined || prefab === undefined) {
    return { refused: "place what, where?" };
  }

  const [id] = World.nextIds(world, 1);
  const placed = World.blank(id, prefab);
  const produces = World.read(world, placed, Produces);
  const due = world.tick + (produces?.every ?? 0);

  return {
    events: [
      {
        changes: [
          { create: prefab, entity: id },
          { component: Where.name, entity: id, set: cell },
          ...(name === undefined
            ? []
            : [{ component: Name.name, entity: id, set: name }]),
          ...(produces === undefined
            ? []
            : [
                {
                  schedule: {
                    action: "produce",
                    at: due,
                    input: { target: id },
                  },
                },
                {
                  component: Producing.name,
                  entity: id,
                  set: { due, since: world.tick },
                },
              ]),
        ],
        detail: `at ${cell.x},${cell.y}`,
        objects: [],
        subject:
          name === undefined
            ? placed
            : { ...placed, components: Name.of(name) },
        verb: "appear",
      },
    ],
  };
});
