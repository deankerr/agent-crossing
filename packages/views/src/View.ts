import * as Prefabs from "@agent-crossing/prefabs/Prefabs";
import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import type * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as World from "@agent-crossing/world/World";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

import * as CellView from "./CellView.ts";
import * as EntityListView from "./internal/entity-list-view.ts";
import * as HistoryView from "./internal/history-view.ts";
import * as LookView from "./internal/look-view.ts";
import * as MapView from "./internal/map-view.ts";
import * as PrefabListView from "./internal/prefab-list-view.ts";
import * as SummaryView from "./SummaryView.ts";

export const ViewSummary = Schema.TaggedStruct("ViewSummary", {}).annotate({
  description:
    "The world's extent (the bounding box of its floors), how many cells of each floor and of water it has, how many entities of each sort it holds, and how many events its history has. Start here.",
});

export const ViewMap = Schema.TaggedStruct("ViewMap", {
  rect: Schema.optionalKey(
    Region.Rect.annotate({
      description:
        'The rectangle to map, {"_tag":"Rect","from":{"x":0,"y":0},"to":{"x":20,"y":10}}; the whole world when left out.',
    })
  ),
}).annotate({
  description:
    "A character map of a rectangle of the world, a level map of the same cells and a legend. Give a rectangle, or none for the whole world. Maps are at most 128 x 128 cells; a larger request is cut down from its north-west corner and the text says so.",
});

export const ViewCell = Schema.TaggedStruct("ViewCell", {
  cell: Cell.Cell.annotate({ description: "The cell to look at." }),
}).annotate({
  description:
    "One cell in detail: its floor and any liquid with their levels, whether it is land or water, and every other entity on it with its id and effective components.",
});

export const ViewEntities = Schema.TaggedStruct("ViewEntities", {
  region: Schema.optionalKey(
    Region.Region.annotate({
      description: "The region to look in; the whole world when left out.",
    })
  ),
  prefab: Schema.optionalKey(
    Prefabs.Name.annotate({
      description:
        "Only entities of this prefab, floors and liquids included; every entity but the floors and liquids when left out.",
    })
  ),
  limit: Schema.optionalKey(
    Schema.Int.annotate({
      description: `The most entities to list, default ${EntityListView.DEFAULT_LIMIT}, at most ${EntityListView.MAX_LIMIT}.`,
    })
  ),
}).annotate({
  description: `Lists entities with their ids, prefabs and cells, oldest first: in a region or the whole world. Without a prefab it lists every entity but the floors and liquids; with one, only entities of that prefab. Shows at most \`limit\` (default ${EntityListView.DEFAULT_LIMIT}, at most ${EntityListView.MAX_LIMIT}) and says how many there are in all.`,
});

export const ViewPrefabs = Schema.TaggedStruct("ViewPrefabs", {}).annotate({
  description:
    "Every prefab with its glyph, name, label, layer and habitat, and whether it is an obstacle.",
});

export const ViewHistory = Schema.TaggedStruct("ViewHistory", {
  limit: Schema.optionalKey(
    Schema.Int.annotate({
      description: `The most events to show, default ${HistoryView.DEFAULT_LIMIT}, at most ${HistoryView.MAX_LIMIT}.`,
    })
  ),
}).annotate({
  description: `The latest edits to the world, one line each with its sequence number and time. Default ${HistoryView.DEFAULT_LIMIT}, at most ${HistoryView.MAX_LIMIT}.`,
});

export const Look = Schema.TaggedStruct("Look", {
  character: Entity.Id.annotate({
    description: "The id of the character looking, like e42.",
  }),
}).annotate({
  description:
    "What a character sees around it now: where it is, and whether it is walking, and a map of the cells up to 3 away in each direction, with the character drawn as @, every entity where it is at this moment, other characters listed by name and id, and each entity in sight that bears something, with its id and whether what it bears has grown.",
});

/** The world as data: not a member of {@link View}, which holds the views answered in words. */
export const ViewWorld = Schema.TaggedStruct("ViewWorld", {
  region: Schema.optionalKey(
    Region.Region.annotate({
      description: "The region to look in; the whole world when left out.",
    })
  ),
}).annotate({
  description:
    "The world as data, for a program that keeps a copy of the world rather than for reading: every entity in a region at this moment, or in the whole world, as it is stored, floors and liquids included, with the sequence number of the last event they include. A walking entity counts where it has got to, and is given at the end of its walk with its walk.",
});

/** What may be asked to see of the world. */
export const View = Schema.Union([
  ViewSummary,
  ViewMap,
  ViewCell,
  ViewEntities,
  ViewPrefabs,
  ViewHistory,
  Look,
]).pipe(Schema.toTaggedUnion("_tag"));

/**
 * Where a view looks: at every entity, at the entities in a region at the
 * moment it is read, or at none.
 */
export const Where = Schema.TaggedUnion({
  Everywhere: {},
  Within: { region: Region.Region },
  Nowhere: {},
});

/**
 * The id of the entity a view is centered on, which must be read before the
 * view knows {@link where} to look: a look's character.
 */
export const center = (view: typeof View.Type) =>
  view._tag === "Look"
    ? Option.some(view.character)
    : Option.none<typeof Entity.Id.Type>();

/**
 * Where a view looks at `now`, given the entity it is centered on as read
 * (see {@link center}): the world a view's {@link text} is given need hold
 * only the entities there.
 */
export const where = (
  view: typeof View.Type,
  centered: Option.Option<typeof Entity.Entity.Type>,
  now: typeof Event.Timestamp.Type
) =>
  View.match(view, {
    Look: () =>
      Option.match(centered, {
        onNone: () => Where.cases.Nowhere.make({}),
        onSome: (character) =>
          Where.cases.Within.make({
            // WARNING: the world is read a moment after `now`, so the margin covers a step the character takes meanwhile.
            region: Region.padded(
              LookView.sightOf(Entity.cellAt(character, now)),
              STEP_MARGIN
            ),
          }),
      }),
    ViewCell: ({ cell }) =>
      Where.cases.Within.make({
        region: Region.Region.cases.Cells.make({ cells: [cell] }),
      }),
    ViewEntities: ({ region }) =>
      region === undefined
        ? Where.cases.Everywhere.make({})
        : Where.cases.Within.make({ region }),
    ViewHistory: () => Where.cases.Nowhere.make({}),
    ViewMap: ({ rect }) =>
      rect === undefined
        ? Where.cases.Everywhere.make({})
        : Where.cases.Within.make({ region: rect }),
    ViewPrefabs: () => Where.cases.Nowhere.make({}),
    ViewSummary: () => Where.cases.Everywhere.make({}),
  });

const STEP_MARGIN = 1;

const EMPTY_MAP =
  "The world is empty: no cell has a floor, so there is no map.";

/** How many of the latest events a view shows: none but for the history. */
export const eventsNeeded = (view: typeof View.Type) =>
  view._tag === "ViewHistory"
    ? Math.max(
        1,
        Math.min(
          HistoryView.MAX_LIMIT,
          Math.trunc(view.limit ?? HistoryView.DEFAULT_LIMIT)
        )
      )
    : 0;

/**
 * The view in words, from the world, the latest events (as many as
 * {@link eventsNeeded} asks for, oldest first) and how many events the
 * history has in all, at `now`. Every view reads the world as it is at
 * `now`, with each walking entity where it has got to.
 */
export const text = (
  view: typeof View.Type,
  stored: World.World,
  latest: readonly (typeof HistoryView.Entry.Type)[],
  eventCount: number,
  now: typeof Event.Timestamp.Type
) => {
  const world = World.at(stored, now);

  return View.match(view, {
    Look: ({ character }) => LookView.text(world, character, now),
    ViewCell: ({ cell }) => CellView.text(world, cell),
    ViewEntities: ({ limit, prefab, region }) =>
      EntityListView.text(
        world,
        Option.fromNullishOr(region),
        Option.fromNullishOr(prefab),
        limit ?? EntityListView.DEFAULT_LIMIT,
        now
      ),
    ViewHistory: () => HistoryView.text(latest, eventCount),
    ViewMap: ({ rect }) =>
      Option.getOrElse(
        MapView.ifAny(world, Option.fromNullishOr(rect)),
        () => EMPTY_MAP
      ),
    ViewPrefabs: () => PrefabListView.text,
    ViewSummary: () =>
      `${SummaryView.text(world)}\nHistory: ${eventCount} events.`,
  });
};
