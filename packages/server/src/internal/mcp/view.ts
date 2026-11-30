import * as View from "@agent-crossing/views/View";
import * as World from "@agent-crossing/world/World";
import * as Clock from "effect/Clock";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";

import * as WorldClient from "../../WorldClient.ts";

/**
 * The common path of every view: the entity it is centered on is read, then
 * the entities where it looks and the events it shows, and the view is told
 * in words from a world of those entities alone, at the moment the World
 * object read them, or now when it read none.
 */
export const viewing = Effect.map(
  WorldClient.WorldClient,
  (world) => (view: typeof View.View.Type) =>
    Effect.gen(function* () {
      const centered = yield* Effect.map(
        Effect.transposeOption(Option.map(View.center(view), world.entity)),
        Option.flatten
      );

      const now = yield* Clock.currentTimeMillis;

      const seen = yield* View.Where.match(View.where(view, centered, now), {
        Everywhere: () => world.entities(Option.none()),
        Nowhere: () => Effect.succeed({ at: now, cursor: 0, entities: [] }),
        Within: ({ region }) => world.entities(Option.some(region)),
      });

      const needed = View.eventsNeeded(view);

      const latest =
        needed > 0
          ? yield* world.events(needed)
          : { cursor: seen.cursor, events: [] };

      return View.text(
        view,
        World.make(seen.entities, 0),
        latest.events,
        latest.cursor,
        seen.at
      );
    })
);
