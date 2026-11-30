import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import type * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";

/**
 * The entities in the region at `now`, or every entity when none is given,
 * oldest first, each as it is stored: a walking entity counts at the cell it
 * has reached by then.
 */
export const within = (
  world: World.World,
  region: Option.Option<typeof Region.Region.Type>,
  now: typeof Event.Timestamp.Type
) =>
  Option.match(region, {
    onNone: () => World.entities(world),
    onSome: (chosen) => {
      const keys = new Set<string>(Arr.map(Region.cells(chosen), Cell.key));

      return Arr.filter(World.entities(world), (entity) =>
        keys.has(Cell.key(Entity.cellAt(entity, now)))
      );
    },
  });
