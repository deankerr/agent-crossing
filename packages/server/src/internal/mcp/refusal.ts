import * as Prefabs from "@agent-crossing/prefabs/Prefabs";
import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import type * as Refusal from "@agent-crossing/world/Refusal";
import * as Arr from "effect/Array";
import * as Match from "effect/Match";

const listed = (names: readonly string[]) => Arr.join(names, ", ");

const article = (noun: string) =>
  /^[aeiou]/u.test(noun) ? `an ${noun}` : `a ${noun}`;

const namesWhere = (
  keep: (components: (typeof Prefabs.all)[number]["components"]) => boolean
) =>
  Arr.map(
    Arr.filter(Prefabs.all, (one) => keep(one.components)),
    (one) => one.name
  );

const unlayered = namesWhere((components) => components.layer === undefined);

const liquids = namesWhere((components) => components.layer === "liquid");

const waterDwellers = namesWhere(
  (components) =>
    components.layer !== "floor" &&
    components.layer !== "liquid" &&
    Entity.habitat(components).includes("water")
);

/** Why a command did nothing, and what would work instead. */
export const refusalText = (refusal: typeof Refusal.Refusal.Type) =>
  Match.value(refusal).pipe(
    Match.tagsExhaustive({
      AlreadyThere: ({ cell, entity }) =>
        `${entity} is already at cell ${Cell.format(cell)}, so there is nowhere to walk. Choose another cell.`,
      LayerTaken: ({ cell, layer, occupant }) =>
        `The ${layer} layer of cell ${Cell.format(cell)} is taken by ${occupant.id}, ${article(Entity.components(occupant).label.noun)} (${occupant.prefab}). Each cell holds at most one entity per layer (floor, liquid, cover or object). Choose another cell, or move or remove ${occupant.id} first; to change a floor, use fill_region. Entities with no layer (${listed(unlayered)}) may share any cell.`,
      NoHabitat: ({ entity }) =>
        `${entity} has no habitat, so there is no place it may walk. Give it one first with change_entity, such as {"habitat":["land"]}, or put it in a cell at once with move_entity.`,
      NoPath: ({ entity, from, to }) =>
        `No path leads from cell ${Cell.format(from)}, where ${entity} is, to cell ${Cell.format(to)}: obstacles or places outside its habitat cut off every way. Choose a cell it can reach.`,
      OutOfReach: ({ entity, from, to }) =>
        `${entity} is at cell ${Cell.format(to)}, out of reach from cell ${Cell.format(from)}: only what is on the same cell or one of the four beside it, north, south, east or west, is in reach. Walk to a cell beside it first.`,
      BearsNothing: ({ entity }) =>
        `${entity} bears nothing, so it cannot be shaken: only an entity that bears something, such as a fruit tree, can. Choose one of those.`,
      Obstructed: ({ cell, obstacle }) =>
        `Cell ${Cell.format(cell)} holds ${obstacle.id}, ${article(Entity.components(obstacle).label.noun)} (${obstacle.prefab}), which is an obstacle: no character may go into its cell. Choose a cell beside it.`,
      NoFloor: ({ cell }) =>
        `Cell ${Cell.format(cell)} has no floor, so it is outside the world. Choose a cell inside the world (view_summary gives its extent), or lay a floor there first with fill_region.`,
      UnknownEntity: ({ entity }) =>
        `There is no entity ${entity}: it may have been removed. view_entities and view_cell list the ids of what is there.`,
      UnsuitablePlace: ({ cell, habitat, place }) =>
        place === "water"
          ? `Cell ${Cell.format(cell)} is water, and that entity's habitat is ${Arr.join(habitat, " and ")}. Only entities whose habitat includes water (${listed(waterDwellers)}) may be in water. Choose land, or remove the liquid (${listed(liquids)}) there first with clear_region and that prefab.`
          : `Cell ${Cell.format(cell)} is land, and that entity's habitat is ${Arr.join(habitat, " and ")}. Choose a water cell, or put a liquid there first with fill_region.`,
    })
  );
