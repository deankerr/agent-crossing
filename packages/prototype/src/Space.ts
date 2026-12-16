import * as Arr from "effect/Array";

import { IsFalling } from "./components/IsFalling.ts";
import { Where } from "./components/Where.ts";
import type * as Context from "./engine/Context.ts";
import type * as Event from "./engine/Event.ts";
import * as Cell from "./primitives/Cell.ts";
import type * as Component from "./primitives/Component.ts";

/**
 * Where things are, for actions and reactions: readings of the `where`
 * component, built on `ctx` and on events. The engine knows nothing of them.
 */

/** The ids of the entities in the world at a cell, by an action or a reaction. */
export const at = (ctx: Context.Reading, cell: typeof Cell.Cell.Type) =>
  Arr.filter(ctx.having(Where), (entityId) => {
    const here = ctx.read(entityId, Where).found;

    return here !== null && Cell.equals(here, cell);
  });

/**
 * A search of cells for a component: what was looked for, where, the ids of
 * the entities it does not count, and a read entry for every entity in the
 * world at those cells, set or not, counted or not. A check holds it as it
 * stands.
 */
export const search = <Of extends Component.Value>(
  ctx: Context.Reading,
  cells: readonly (typeof Cell.Cell.Type)[],
  component: Component.Component<Of>,
  except: readonly string[]
) => ({
  cells,
  component: component.name,
  entries: Arr.flatMap(cells, (cell) =>
    Arr.map(at(ctx, cell), (entityId) => ctx.read(entityId, component))
  ),
  except,
});

/**
 * Each entity whose `where` an event changed and that is not falling, and the
 * cell it came to: it moved there or was placed there. A falling thing has
 * not arrived yet.
 */
export const arrivals = (
  ctx: Context.Reading,
  event: typeof Event.Event.Type
) =>
  Arr.flatMap(event.changes, (change) =>
    change.component === Where.name &&
    Where.is(change.became) &&
    ctx.read(change.entityId, IsFalling).found === null
      ? [{ cell: change.became, entityId: change.entityId }]
      : []
  );

/** Each entity an event stopped falling, and the cell it landed in. */
export const landings = (
  ctx: Context.Reading,
  event: typeof Event.Event.Type
) =>
  Arr.flatMap(event.changes, (change) => {
    if (
      change.component !== IsFalling.name ||
      change.found === null ||
      change.became !== null
    ) {
      return [];
    }

    const cell = ctx.read(change.entityId, Where).found;

    return cell === null ? [] : [{ cell, entityId: change.entityId }];
  });
