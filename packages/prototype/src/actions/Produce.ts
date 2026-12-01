import * as Arr from "effect/Array";

import { Produces } from "../components/Produces.ts";
import { Producing } from "../components/Producing.ts";
import * as Action from "../engine/Action.ts";
import * as World from "../engine/World.ts";

/**
 * What produces makes its fruit or seed, which appears in its inventory, and
 * then starts on the next lot. One that is still holding something makes
 * nothing this time. Nobody does this: the schedule asks for it.
 */
export const Produce = Action.make("produce", (world, input) => {
  const target = World.find(world, input.target);

  if (target === undefined) {
    return Action.missing;
  }

  const produces = World.read(world, target, Produces);

  if (produces === undefined) {
    return { events: [] };
  }

  const made =
    target.inventory.length > 0
      ? []
      : Arr.map(World.nextIds(world, produces.count), (id) =>
          World.blank(id, produces.prefab)
        );

  const due = world.tick + produces.every;

  return {
    events: [
      {
        changes: [
          ...Arr.flatMap(made, (thing) => [
            { create: thing.prefab, entity: thing.id },
            { entity: thing.id, into: target.id },
          ]),
          {
            schedule: {
              action: "produce",
              at: due,
              input: { target: target.id },
            },
          },
          {
            component: Producing.name,
            entity: target.id,
            set: { due, since: world.tick },
          },
        ],
        detail: made.length === 0 ? "nothing, as it is still full" : "",
        objects: made,
        subject: target,
        verb: "produce",
      },
    ],
  };
});
