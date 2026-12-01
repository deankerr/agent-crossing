import { Sheds } from "../components/Sheds.ts";
import { Where } from "../components/Where.ts";
import * as Action from "../engine/Action.ts";
import * as Apply from "../engine/Apply.ts";
import type * as Event from "../engine/Event.ts";
import * as Space from "../engine/Space.ts";
import * as World from "../engine/World.ts";

/**
 * Shake something within reach. What sheds drops each thing it holds onto a
 * cell beside it, and loses what has no room to land.
 */
export const Shake = Action.make("shake", (world, input) => {
  const subject = World.find(world, input.subject);
  const target = World.find(world, input.target);

  if (subject === undefined || target === undefined) {
    return Action.missing;
  }

  if (!Space.reaches(world, subject, target)) {
    return { refused: "out of reach" };
  }

  const events: (typeof Event.Event.Type)[] = [
    { changes: [], objects: [target], subject, verb: "shake" },
  ];

  if (World.read(world, target, Sheds) === undefined) {
    return { events };
  }

  let now = world;

  for (const thing of target.inventory) {
    const cell = Space.freeCellBeside(now, target);

    const event: typeof Event.Event.Type =
      cell === undefined
        ? {
            changes: [{ entity: thing.id, outOf: target.id }],
            objects: [thing],
            subject: target,
            verb: "lose",
          }
        : {
            changes: [
              { entity: thing.id, outOf: target.id },
              {
                component: Where.name,
                entity: thing.id,
                set: cell,
              },
            ],
            objects: [thing],
            subject: target,
            verb: "drop",
          };

    events.push(event);
    now = Apply.event(now, event);
  }

  return { events };
});
