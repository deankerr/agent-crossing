import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import type * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as Walk from "@agent-crossing/world/Walk";
import * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Order from "effect/Order";
import * as Str from "effect/String";

import { drawnOf, grid, terrainGlyphs } from "./map-view.ts";
import { article, bearing, called, nounOf, plural } from "./words.ts";

const REACH = 3;

const BLANK = " ";

const YOU = "@";

const OTHER_CHARACTER = "C";

type Present = typeof Entity.Entity.Type;

type At = typeof Cell.Cell.Type;

type Time = typeof Event.Timestamp.Type;

const isCharacter = (entity: Present) =>
  Entity.components(entity).character === true;

const characterGlyph = (entity: Present) => {
  const first = Str.toUpperCase(Entity.components(entity).name?.[0] ?? "");

  return /^[A-Z]$/u.test(first) ? first : OTHER_CHARACTER;
};

const terrainLast = Order.mapInput(
  Order.Boolean,
  ([glyph]: readonly [string, string]) => terrainGlyphs.includes(glyph)
);

const terrainText = (world: World.World, cell: At) =>
  Option.match(World.liquidAt(world, cell), {
    onNone: () =>
      Option.match(World.floorAt(world, cell), {
        onNone: () => "outside the world",
        onSome: (floor) => `on ${nounOf(floor)}`,
      }),
    onSome: (liquid) => `in ${nounOf(liquid)}`,
  });

const whereabouts = (world: World.World, character: Present, now: Time) =>
  character.walk !== undefined && Entity.isWalking(character, now)
    ? `walking to ${Cell.format(Walk.destination(character.walk))} (${plural(Walk.stepsLeft(character.walk, now), "step", "steps")} left)`
    : terrainText(world, character.cell);

/** The rectangle a character sees from `cell`: the cells up to three away in each direction. */
export const sightOf = (cell: At) =>
  Region.padded(Region.rect(cell, cell), REACH);

const bearingText = (entity: Present, now: Time) =>
  Option.map(
    bearing(entity, now),
    (has) =>
      `${Str.capitalize(article(nounOf(entity)))} (${entity.id}) at ${Cell.format(entity.cell)}, ${has}.`
  );

const sight = (world: World.World, character: Present, now: Time) => {
  const others = new Map<string, string>();
  const seen = new Map<string, string>();
  const bearers: string[] = [];

  const glyphAt = (cell: At) => {
    const entities = World.entitiesAt(world, cell);

    bearers.push(
      ...Arr.getSomes(Arr.map(entities, (entity) => bearingText(entity, now)))
    );

    if (Arr.some(entities, (entity) => entity.id === character.id)) {
      return YOU;
    }

    return Option.match(Arr.findFirst(entities, isCharacter), {
      onNone: () =>
        Option.match(drawnOf(entities), {
          onNone: () => BLANK,
          onSome: ({ glyph, noun }) => {
            if (!seen.has(glyph)) {
              seen.set(glyph, noun);
            }

            return glyph;
          },
        }),
      onSome: (other) => {
        const glyph = characterGlyph(other);
        others.set(other.id, `${glyph} ${called(other)}`);

        return glyph;
      },
    });
  };

  const rows = grid(sightOf(character.cell), glyphAt);

  const legend = Arr.join(
    [
      `${YOU} you`,
      ...others.values(),
      ...Arr.map(
        Arr.sort(Arr.fromIterable(seen), terrainLast),
        ([glyph, noun]) => `${glyph} ${noun}`
      ),
    ],
    "   "
  );

  return [
    ...rows,
    "",
    legend,
    ...(bearers.length === 0 ? [] : ["", ...bearers]),
  ];
};

/**
 * What a character sees around it, in the world as it is at `now`: where it
 * is, a map of the cells up to three away in each direction, a legend
 * naming the other characters, and each entity in sight that bears something,
 * with its id and whether what it bears has grown.
 */
export const text = (
  world: World.World,
  id: typeof Entity.Id.Type,
  now: Time
) =>
  Option.match(World.entity(world, id), {
    onNone: () => `There is no entity ${id}: it may have been removed.`,
    onSome: (character) => {
      if (!isCharacter(character)) {
        return `${id} is not a character: it is ${article(nounOf(character))}.`;
      }

      return Arr.join(
        [
          `You are ${called(character)} at ${Cell.format(character.cell)}, ${whereabouts(world, character, now)}.`,
          "",
          ...sight(world, character, now),
        ],
        "\n"
      );
    },
  });
