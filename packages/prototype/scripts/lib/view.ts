import * as Arr from "effect/Array";
import * as Formatter from "effect/Formatter";
import * as Predicate from "effect/Predicate";
import * as Record from "effect/Record";
import type * as Schema from "effect/Schema";

import { PrefabName } from "../../src/components/PrefabName.ts";
import { Where } from "../../src/components/Where.ts";
import * as Check from "../../src/engine/Check.ts";
import type * as Command from "../../src/engine/Command.ts";
import type * as Event from "../../src/engine/Event.ts";
import type * as World from "../../src/engine/World.ts";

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
    "reaction" in issuer
      ? `${issuer.reaction} ${issuer.entityId}`
      : issuer.external;

  return respondsTo === undefined
    ? who
    : `${who}, responding to #${respondsTo}`;
};

// What a read was required to be.
const required = (
  of: Extract<typeof Check.Check.Type, { read: unknown }>["required"]
) => {
  if (Predicate.isString(of)) {
    return of;
  }

  return "equals" in of
    ? `equals ${short(of.equals)}`
    : `one step from ${short(of.oneStepFrom)}`;
};

// One check: a mark, what it read or searched, and what it required. Under a
// search, each entry it read, and whether it counted it.
const check = (made: typeof Check.Check.Type) => {
  const mark = made.passed ? "✓" : "✗";

  if ("read" in made) {
    const { component, entityId, found } = made.read;

    return [
      `  ${mark} ${entityId} ${component}: ${short(found)}, required ${required(made.required)}`,
    ];
  }

  const { cells, component, entries, except } = made.search;

  const counted = Check.found(made.search).length;

  const where = Arr.join(Arr.map(cells, short), " ");

  const excepting = Arr.isReadonlyArrayNonEmpty(except)
    ? ` except ${Arr.join(except, " ")}`
    : "";

  const set = counted === 0 ? "none set" : `${counted} set`;

  return [
    `  ${mark} search ${where} for ${component}${excepting}: ${set}, required ${made.required}`,
    ...Arr.map(entries, (entry) => {
      const line = `      ${entry.entityId} ${entry.component}: ${short(entry.found)}`;

      return Arr.contains(except, entry.entityId)
        ? `${line} (not counted)`
        : line;
    }),
  ];
};

/** An event: its id and command, each change, then each check its action made. */
export const event = (happened: typeof Event.Event.Type) => {
  const { action, actorId, cell } = happened.command;

  return [
    `#${happened.id} ${action} ${actorId} at ${short(cell)}  (${origin(happened.command)})`,
    ...Arr.map(
      happened.changes,
      (change) =>
        `  ${change.entityId} ${change.component}: ${short(change.found)} → ${short(change.became)}`
    ),
    ...Arr.flatMap(happened.checks, check),
  ];
};

/**
 * The world, one line per entity, in the world or not: its id and prefab,
 * then each other component.
 */
export const world = (state: typeof World.World.Type) =>
  Arr.map(Record.values(state.entities), ({ components, id }) => {
    const prefab = components[PrefabName.name];

    const fields = Arr.map(
      Record.toEntries(Record.remove(components, PrefabName.name)),
      ([key, value]) => `${key}: ${short(value)}`
    );

    return `  ${id} (${PrefabName.is(prefab) ? prefab : "no prefab"}) ${Arr.join(fields, ", ")}`;
  });
