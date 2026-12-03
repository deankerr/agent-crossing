import * as Arr from "effect/Array";
import * as Formatter from "effect/Formatter";
import * as Predicate from "effect/Predicate";
import * as Record from "effect/Record";
import type * as Schema from "effect/Schema";

// Keys whose non-empty array value is written one item per line.
const blocks = new Set([
  "before",
  "after",
  "changes",
  "found",
  "checks",
  "events",
]);

// Known keys in the order they are written; unknown keys sit between these
// and the block keys that close an object.
const known = [
  "action",
  "input",
  "before",
  "result",
  "after",
  "refused",
  "verb",
  "subject",
  "objects",
  "check",
  "cell",
  "cast",
  "id",
  "entity",
  "create",
  "component",
  "set",
  "remove",
  "where",
];

const closing = ["changes", "found", "checks", "events"];

const rank = (key: string) => {
  const last = closing.indexOf(key);

  if (last !== -1) {
    return known.length + 1 + last;
  }

  const first = known.indexOf(key);

  return first === -1 ? known.length : first;
};

type Entry = readonly [string, Schema.Json];

// An object's fields, known keys first and blocks last.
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

const isBlock = ([key, value]: Entry) =>
  blocks.has(key) && Arr.isArray<Schema.Json>(value) && value.length > 0;

const field = (key: string, value: string) =>
  `${Formatter.formatJson(key)}: ${value}`;

type Render = (value: Schema.Json) => string;

// Everything not under a block key: one line, however deep.
const line: Render = (value) => {
  if (isScalar(value)) {
    return Formatter.formatJson(value);
  }

  if (Arr.isArray<Schema.Json>(value)) {
    return `[${Arr.join(
      Arr.map(value, (item) => line(item)),
      ", "
    )}]`;
  }

  const fields = Arr.map(entries(value), ([key, item]) =>
    field(key, line(item))
  );

  return fields.length === 0 ? "{}" : `{ ${Arr.join(fields, ", ")} }`;
};

type Write = (value: Schema.Json, indent: string) => string;

// A block's items, one to a line, with the closing bracket at `indent`.
const spread: Write = (value, indent) => {
  const items = Arr.isArray<Schema.Json>(value) ? value : [];
  const inner = `${indent}  `;
  const body = Arr.map(items, (item) => `${inner}${write(item, inner)}`);

  return `[\n${Arr.join(body, ",\n")}\n${indent}]`;
};

// A value that may hold blocks, whose own first line starts at `indent`:
// its inline fields open it, then each block takes its own lines.
const write: Write = (value, indent) => {
  if (isScalar(value) || Arr.isArray<Schema.Json>(value)) {
    return line(value);
  }

  const fields = entries(value);
  const spreading = Arr.filter(fields, isBlock);

  if (spreading.length === 0) {
    return line(value);
  }

  const inner = `${indent}  `;

  const inline = Arr.map(
    Arr.filter(fields, (entry) => !isBlock(entry)),
    ([key, item]) => field(key, line(item))
  );

  const opening = inline.length === 0 ? "{" : `{ ${Arr.join(inline, ", ")},`;

  const lines = Arr.map(
    spreading,
    ([key, item]) => `${inner}${field(key, spread(item, inner))}`
  );

  return `${opening}\n${Arr.join(lines, ",\n")} }`;
};

/**
 * Write a run's report as valid JSON that a person can read: each item of a
 * block (`before`, `after`, `events`, `checks`, `found`, `changes`) on its own
 * line, and everything else on one line.
 */
export const format = (value: Schema.JsonObject) => {
  const lines = Arr.map(entries(value), (entry) => {
    const [key, item] = entry;
    const written = isBlock(entry) ? spread(item, "  ") : write(item, "  ");

    return `  ${field(key, written)}`;
  });

  return `{\n${Arr.join(lines, ",\n")}\n}\n`;
};
