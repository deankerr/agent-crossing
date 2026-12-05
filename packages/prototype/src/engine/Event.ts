import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import { Where } from "../components/Where.ts";
import type * as Component from "../primitives/Component.ts";
import * as Entity from "../primitives/Entity.ts";
import * as Command from "./Command.ts";
import * as World from "./World.ts";

/**
 * One piece of component state that took part in a command: the value it
 * had (`null` when not set) and, only when it was changed, the value it
 * became (`null` when unset).
 */
export const Involved = Schema.Struct({
  became: Schema.optionalKey(Schema.Json),
  component: Schema.String,
  entityId: Entity.Id,
  found: Schema.Json,
});

/**
 * What one command gave: an id that never repeats, the command, the state
 * that took part, and the action's own working, for developers only.
 */
export const Event = Schema.Struct({
  command: Command.Command,
  debug: Schema.Json,
  id: Schema.Finite,
  involved: Schema.Array(Involved),
});

/** An entry for a component an action read and left alone. */
export const found = <
  Value extends Schema.Top & { readonly Type: Schema.Json },
>(
  world: typeof World.World.Type,
  entity: typeof Entity.Entity.Type,
  component: ReturnType<typeof Component.make<string, Value>>
) => ({
  component: component.name,
  entityId: entity.id,
  found: World.read(world, entity, component) ?? null,
});

/** Each entity whose `where` an event changed, and the cell it came to. */
export const arrivals = (event: typeof Event.Type) =>
  Arr.flatMap(event.involved, (entry) =>
    entry.component === Where.name && Where.is(entry.became)
      ? [{ cell: entry.became, entityId: entry.entityId }]
      : []
  );
