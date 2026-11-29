import type * as Components from "@agent-crossing/definitions/Components";
import * as Prefabs from "@agent-crossing/definitions/Prefabs";
import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import * as Region from "@agent-crossing/world/Region";
import * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Order from "effect/Order";
import * as Str from "effect/String";

import { labelOf, listed, rectText } from "./words.ts";

const MAP_MAX_SIDE = 128;

const BLANK = " ";

const DRAWN_ORDER: readonly (typeof Components.Layer.Type | undefined)[] = [
  "object",
  "cover",
  undefined,
  "liquid",
  "floor",
];

const shown = (entities: readonly (typeof Entity.Entity.Type)[]) =>
  Arr.findFirst(DRAWN_ORDER, (layer) =>
    Arr.findFirst(
      entities,
      (entity) => Entity.components(entity).layer === layer
    )
  );

interface Drawn {
  readonly glyph: string;
  readonly noun: string;
}

/** The label a cell is drawn with, from the entities in it: none when none of them is a floor. */
export const drawnOf = (entities: readonly (typeof Entity.Entity.Type)[]) =>
  Option.map(Arr.findFirst(entities, Entity.isFloor), (floor) =>
    Option.match(shown(entities), {
      onNone: () => labelOf(floor),
      onSome: labelOf,
    })
  );

const drawnAt = (world: World.World, cell: typeof Cell.Cell.Type) =>
  drawnOf(World.entitiesAt(world, cell));

const levelAt = (world: World.World, cell: typeof Cell.Cell.Type) =>
  Option.match(World.floorAt(world, cell), {
    onNone: () => BLANK,
    onSome: (floor) => {
      if (Option.isSome(World.liquidAt(world, cell))) {
        return "~";
      }

      const level = Entity.level(floor);

      return level < 0 ? "_" : `${level}`;
    },
  });

const placeLabel = (row: string[], column: number, label: string) => {
  const free = Arr.every(
    Arr.range(column - 1, column + label.length),
    (at) => (row[at] ?? BLANK) === BLANK
  );

  if (free && column + label.length <= row.length) {
    Arr.forEach(Arr.fromIterable(label), (character, offset) => {
      row[column + offset] = character;
    });
  }
};

const columnHeaders = (rect: typeof Region.Rect.Type, margin: string) => {
  const xs = Arr.range(rect.from.x, rect.to.x);
  const labels = Arr.makeBy(xs.length, () => BLANK);

  placeLabel(labels, 0, `${rect.from.x}`);
  Arr.forEach(xs, (x, column) => {
    if (x % 10 === 0) {
      placeLabel(labels, column, `${x}`);
    }
  });

  return [
    Str.trimEnd(`${margin}${Arr.join(labels, "")}`),
    `${margin}${Arr.join(
      Arr.map(xs, (x) => `${Math.abs(x) % 10}`),
      ""
    )}`,
  ];
};

/**
 * The rectangle drawn one character per cell: two header rows naming the
 * columns, then each row led by its y.
 */
export const grid = (
  rect: typeof Region.Rect.Type,
  characterAt: (cell: typeof Cell.Cell.Type) => string
) => {
  const width = Math.max(`${rect.from.y}`.length, `${rect.to.y}`.length);
  const margin = Str.repeat(width + 1)(BLANK);

  const rows = Arr.map(Arr.range(rect.from.y, rect.to.y), (y) => {
    const line = Arr.join(
      Arr.map(Arr.range(rect.from.x, rect.to.x), (x) =>
        Option.match(Cell.at(x, y), {
          onNone: () => BLANK,
          onSome: characterAt,
        })
      ),
      ""
    );

    return Str.trimEnd(`${Str.padStart(width, BLANK)(`${y}`)} ${line}`);
  });

  return [...columnHeaders(rect, margin), ...rows];
};

/** The glyphs of the floors and liquids, in the order of the prefabs. */
export const terrainGlyphs: readonly string[] = Arr.flatMap(
  Prefabs.all,
  (prefab) => {
    const { label, layer } = prefab.components;

    return layer === "floor" || layer === "liquid" ? [label.glyph] : [];
  }
);

const legendOf = (drawn: readonly Drawn[]) => {
  const nouns = new Map<string, string>();

  for (const { glyph, noun } of drawn) {
    if (!nouns.has(glyph)) {
      nouns.set(glyph, noun);
    }
  }

  const order = Order.mapInput(
    Order.Number,
    ([glyph]: readonly [string, string]) => {
      const position = terrainGlyphs.indexOf(glyph);

      return position === -1 ? terrainGlyphs.length : position;
    }
  );

  return `Legend: ${listed(
    Arr.map(
      Arr.sort(Arr.fromIterable(nouns), order),
      ([glyph, noun]) => `${glyph} ${noun}`
    )
  )}`;
};

const rendered = (world: World.World, rect: typeof Region.Rect.Type) => {
  const drawn: Drawn[] = [];

  const glyphs = grid(rect, (cell) =>
    Option.match(drawnAt(world, cell), {
      onNone: () => BLANK,
      onSome: (seen) => {
        drawn.push(seen);

        return seen.glyph;
      },
    })
  );

  const levels = grid(rect, (cell) => levelAt(world, cell));

  return [
    ...glyphs,
    "",
    "Levels (0 low to 7 high, _ below 0, ~ water):",
    ...levels,
    "",
    legendOf(drawn),
  ];
};

const AXES =
  "x grows east (right) and y grows south (down). The first header row labels the first column's x and every multiple of 10 that fits, each label starting above its column; the second gives the last digit of each column's x, without its sign; each row starts with its y. One character per cell; blank cells are outside the world.";

/**
 * The map of a rectangle: how to read it, the glyph map, the level map of the
 * same cells and a legend of the glyphs that appear. At most
 * 128 × 128 cells, cut from the north-west corner.
 */
export const text = (world: World.World, rect: typeof Region.Rect.Type) => {
  const asked = Region.rect(rect.from, rect.to);
  const kept = Region.cut(asked, MAP_MAX_SIDE);

  const cut = Region.same(kept, asked)
    ? []
    : [
        `The request covered ${rectText(asked)}; maps are at most ${MAP_MAX_SIDE} × ${MAP_MAX_SIDE} cells, so this shows ${rectText(kept)}.`,
      ];

  return Arr.join(
    [`Map of ${rectText(kept)}. ${AXES}`, ...cut, ...rendered(world, kept)],
    "\n"
  );
};

/**
 * A map of the rectangle, or of the whole world when none is given; none
 * when no rectangle is given and no cell has a floor.
 */
export const ifAny = (
  world: World.World,
  rect: Option.Option<typeof Region.Rect.Type>
) =>
  Option.map(
    Option.orElse(rect, () => World.bounds(world)),
    (given) => text(world, given)
  );
