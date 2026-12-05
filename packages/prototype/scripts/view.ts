import * as Arr from "effect/Array";
import * as Formatter from "effect/Formatter";
import * as Predicate from "effect/Predicate";
import * as Record from "effect/Record";
import type * as Schema from "effect/Schema";

// The longest a line may run before a soft block is broken.
const width = 160;

// Keys whose non-empty array value is always written one item per line.
const blocks = new Set([
  "build",
  "built",
  "scenario",
  "end",
  "performed",
  "events",
]);

// Keys whose non-empty array value is written one item per line only when
// the object it is in would not fit on a line.
const softBlocks = new Set(["changes", "entities"]);

// Known keys in the order they are written; unknown keys follow them, in
// the order they came.
const known = [
  "_tag",
  "build",
  "built",
  "scenario",
  "end",
  "send",
  "number",
  "sequence",
  "from",
  "action",
  "subject",
  "target",
  "id",
  "cause",
  "effect",
  "name",
  "cast",
  "data",
  "error",
  "performed",
  "events",
  "changes",
  "sends",
  "label",
  "glyph",
  "where",
  "entity",
  "create",
  "component",
  "set",
  "remove",
  "cell",
  "prefab",
  "prefabs",
];

const rank = (key: string) => {
  const index = known.indexOf(key);

  return index === -1 ? known.length : index;
};

type Entry = readonly [string, Schema.Json];

// An object's fields, known keys first.
const entries = (value: Schema.JsonObject) =>
  Arr.sort(
    Record.toEntries<string, Schema.Json>(value),
    (a: Entry, b: Entry) => {
      const difference = rank(a[0]) - rank(b[0]);

      if (difference < 0) {
        return -1;
      }

      return difference > 0 ? 1 : 0;
    }
  );

const isScalar = (value: Schema.Json) =>
  Predicate.isNull(value) ||
  Predicate.isString(value) ||
  Predicate.isNumber(value) ||
  Predicate.isBoolean(value);

const field = (key: string, value: string) =>
  `${Formatter.formatJson(key)}: ${value}`;

type Inline = (value: Schema.Json) => string;

// A value on one line.
const inline: Inline = (value) => {
  if (isScalar(value)) {
    return Formatter.formatJson(value);
  }

  if (Arr.isArray<Schema.Json>(value)) {
    return `[${Arr.join(Arr.map(value, inline), ", ")}]`;
  }

  const fields = Arr.map(entries(value), ([name, item]) =>
    field(name, inline(item))
  );

  return fields.length === 0 ? "{}" : `{ ${Arr.join(fields, ", ")} }`;
};

type Write = (
  value: Schema.Json,
  indent: string,
  key?: string,
  long?: boolean
) => string;

// A value on the line it starts on, at `indent`, except that the items of a
// block each take a line of their own beneath it, and the closing bracket
// returns to `indent`. `long` says the object the value is in would not fit
// on a line, which breaks a soft block.
const write: Write = (value, indent, key, long = false) => {
  if (isScalar(value)) {
    return Formatter.formatJson(value);
  }

  if (Arr.isArray<Schema.Json>(value)) {
    const broken =
      key !== undefined &&
      value.length > 0 &&
      (blocks.has(key) || (long && softBlocks.has(key)));

    if (broken) {
      const inner = `${indent}  `;
      const items = Arr.map(value, (item) => `${inner}${write(item, inner)}`);

      return `[\n${Arr.join(items, ",\n")}\n${indent}]`;
    }

    return `[${Arr.join(
      Arr.map(value, (item) => write(item, indent)),
      ", "
    )}]`;
  }

  const tooLong = indent.length + inline(value).length > width;

  const fields = Arr.map(entries(value), ([name, item]) =>
    field(name, write(item, indent, name, tooLong))
  );

  return fields.length === 0 ? "{}" : `{ ${Arr.join(fields, ", ")} }`;
};

/**
 * A run's report as valid JSON that a person can read: each top-level field
 * on a line of its own; each call, each action it performed and each event
 * of that action on a line of its own, beneath the one before; and the
 * changes of an event, or the entities shown, each on a line of their own
 * only when the event would not fit on one line.
 */
export const format = (value: Schema.JsonObject) => {
  const lines = Arr.map(
    entries(value),
    ([key, item]) => `  ${field(key, write(item, "  ", key))}`
  );

  return `{\n${Arr.join(lines, ",\n")}\n}\n`;
};
