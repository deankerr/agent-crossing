import * as Arr from "effect/Array";
import * as Formatter from "effect/Formatter";
import * as Predicate from "effect/Predicate";
import * as Record from "effect/Record";
import type * as Schema from "effect/Schema";

import { Where } from "../../src/components/Where.ts";
import type * as Command from "../../src/engine/Command.ts";
import type * as Event from "../../src/engine/Event.ts";
import * as World from "../../src/engine/World.ts";

// A value short: a cell as `{x,y}`, nothing as `unset`, the rest as JSON.
const short = (value: Schema.Json) => {
  if (Where.is(value)) {
    return `{${value.x},${value.y}}`;
  }

  return Predicate.isNull(value) ? "unset" : Formatter.formatJson(value);
};

// Who issued a command, and the event it responds to.
const origin = ({ issuer, respondsTo }: typeof Command.Command.Type) => {
  const who =
    "system" in issuer
      ? `${issuer.system} ${issuer.entityId}`
      : issuer.external;

  return respondsTo === undefined
    ? who
    : `${who}, responding to #${respondsTo}`;
};

/** An event: its id and command, each involved entry, then its debug. */
export const event = (happened: typeof Event.Event.Type) => {
  const { action, actorId, cell } = happened.command;

  const involved = Arr.map(happened.involved, (entry) => {
    const was = `  ${entry.entityId} ${entry.component}: ${short(entry.found)}`;

    return entry.became === undefined ? was : `${was} → ${short(entry.became)}`;
  });

  return [
    `#${happened.id} ${action} ${actorId} at ${short(cell)}  (${origin(happened.command)})`,
    ...involved,
    `  debug ${Formatter.formatJson(happened.debug)}`,
  ];
};

/**
 * The world, one line per entity, in the world or not: its id, then each
 * component, its own over its prefab's.
 */
export const world = (state: typeof World.World.Type) =>
  Arr.map(Record.values(state.entities), (entity) => {
    const { id, prefab, ...components } = World.view(state, entity);

    const fields = Arr.map(
      Record.toEntries<string, Schema.Json>(components),
      ([key, value]) => `${key}: ${short(value)}`
    );

    return `  ${id} (${prefab}) ${Arr.join(fields, ", ")}`;
  });
