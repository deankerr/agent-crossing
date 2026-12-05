import * as Arr from "effect/Array";

import { Where } from "./components/Where.ts";
import type * as Context from "./engine/Context.ts";
import type * as Event from "./engine/Event.ts";
import * as Cell from "./primitives/Cell.ts";

/**
 * Where things are, for actions and systems: readings of the `where`
 * component, built on `ctx` and on events. The engine knows nothing of them.
 */

/** The ids of the entities in the world at a cell. */
export const at = (ctx: Context.Context, cell: typeof Cell.Cell.Type) =>
  Arr.filter(ctx.having(Where), (entityId) => {
    const here = ctx.read(entityId, Where).found;

    return here !== null && Cell.equals(here, cell);
  });

/** Each entity whose `where` an event changed, and the cell it came to. */
export const arrivals = (event: typeof Event.Event.Type) =>
  Arr.flatMap(event.involved, (entry) =>
    entry.component === Where.name && Where.is(entry.became)
      ? [{ cell: entry.became, entityId: entry.entityId }]
      : []
  );
