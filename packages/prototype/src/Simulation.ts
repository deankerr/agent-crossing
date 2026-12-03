import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import * as Catalog from "./Catalog.ts";
import { HitPoints } from "./components/HitPoints.ts";
import { Name } from "./components/Name.ts";
import { Where } from "./components/Where.ts";
import type * as Cast from "./engine/Cast.ts";
import * as Settle from "./engine/Settle.ts";
import * as World from "./engine/World.ts";

const start: typeof World.World.Type = {
  entities: {
    "apple-tree-1": {
      components: { ...Where.of({ x: 6, y: 7 }), ...HitPoints.of(1) },
      id: "apple-tree-1",
      prefab: "apple tree",
    },
    "luna-2": {
      components: { ...Name.of("Luna"), ...Where.of({ x: 6, y: 8 }) },
      id: "luna-2",
      prefab: "character",
    },
    "water-3": {
      components: Where.of({ x: 7, y: 6 }),
      id: "water-3",
      prefab: "water",
    },
  },
  nextId: 4,
  prefabs: Record.fromEntries(
    Arr.map(Catalog.prefabs, (prefab) => [prefab.name, prefab.components])
  ),
};

/**
 * A simulation: one world, and the only way in to it. It starts with Luna,
 * an apple tree with one hit point left, and water. Everything it takes and
 * gives back is plain data that could cross a wire.
 *
 * `act` asks for one action by name, with an entity named for each of its
 * roles. It gives back why the action was refused, or every event that
 * followed, each holding the receipts of the checks run for it and the
 * events those led to.
 *
 * `look` gives every entity as it is now, with all of its components.
 */
export const make = () => {
  let world = start;

  return {
    act: (name: keyof typeof Catalog.actions, input: typeof Cast.Ids.Type) => {
      const outcome = Catalog.actions[name].run(world, input);

      if ("refused" in outcome) {
        return outcome;
      }

      const [after, events] = Arr.mapAccum(
        outcome.events,
        world,
        (before, event) => {
          const result = Settle.event(Catalog.checks, before, event);

          return [result.world, result.settled];
        }
      );

      world = after;

      return { events };
    },

    look: () =>
      Arr.map(Record.keys(world.entities), (id) => World.view(world, id)),
  };
};
