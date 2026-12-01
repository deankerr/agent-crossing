import * as Components from "@agent-crossing/definitions/Components";
import * as Prefabs from "@agent-crossing/prefabs/Prefabs";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as Str from "effect/String";

import * as Cell from "./Cell.ts";
import type { Timestamp } from "./internal/timestamp.ts";
import * as Walk from "./Walk.ts";

export const Id = Schema.String.check(
  Schema.isPattern(/^e[1-9]\d{0,8}$/u)
).pipe(Schema.brand("EntityId"));

export const idFor = (serial: number) => Id.make(`e${serial}`);

export const serial = (id: typeof Id.Type) => Number(Str.slice(1)(id));

type Time = typeof Timestamp.Type;

/**
 * One thing in the world: a prefab, at a cell, with whatever differs from
 * its prefab. Floors and liquids keep their level in `components`. An entity
 * on a walk is kept at the walk's destination; where it is at a given time
 * is {@link cellAt}. The walk stays on the entity after it ends.
 */
export const Entity = Schema.Struct({
  id: Id,
  prefab: Prefabs.Name,
  cell: Cell.Cell,
  walk: Schema.optionalKey(Walk.Walk),
  components: Components.Components,
});

/** An entity that has a walk, at the walk's destination. */
export const Walking = Schema.Struct({ ...Entity.fields, walk: Walk.Walk });

type Present = typeof Entity.Type;

/** Where the entity is at `now`: the cell of its walk reached by then, or its cell. */
export const cellAt = (entity: Present, now: Time) =>
  entity.walk === undefined
    ? entity.cell
    : (entity.walk.path[Walk.progress(entity.walk, now).reached] ??
      entity.cell);

/** Whether the entity is still on its walk at `now`. */
export const isWalking = (entity: Present, now: Time) =>
  entity.walk !== undefined && Walk.stepsLeft(entity.walk, now) > 0;

/**
 * The prefab named in a component, such as what an entity bears. The
 * prefabs and the commands name only prefabs there, so every name is one.
 */
export const prefabName = (name: string) =>
  Option.getOrThrow(Schema.decodeUnknownOption(Prefabs.Name)(name));

type Described = Pick<typeof Entity.Type, "prefab" | "components">;

/**
 * The components every entity of the prefab starts with. Prefab names are
 * read from the prefabs, so every name has one.
 */
export const prefabComponents = (prefab: typeof Prefabs.Name.Type) =>
  Option.getOrThrow(Option.fromUndefinedOr(Prefabs.byName.get(prefab)))
    .components;

/** `over` wins wherever it says something. */
export const overlay = <Under extends typeof Components.Components.Type>(
  under: Under,
  over: typeof Components.Components.Type
) => ({ ...under, ...over }) satisfies typeof Components.Components.Type;

/** The entity's effective components: its prefab's overlaid by its own. */
export const components = (entity: Described) =>
  overlay(prefabComponents(entity.prefab), entity.components);

/** The level a floor or liquid stores; a missing one reads as 0. */
export const level = (entity: Described) => components(entity).level ?? 0;

export const isFloor = (entity: typeof Entity.Type) =>
  components(entity).layer === "floor";

export const isLiquid = (entity: typeof Entity.Type) =>
  components(entity).layer === "liquid";

type Habitat = readonly [
  typeof Components.Place.Type,
  ...(typeof Components.Place.Type)[],
];

const LAND: Habitat = ["land"];

/** Where an entity can be. One that names no habitat lives on land. */
export const habitat = (effective: typeof Components.Components.Type) => {
  const places: Habitat = effective.habitat ?? LAND;

  return places;
};

/**
 * How far what the entity bears has grown back, from 0 just after it was
 * shaken to 1 when it is ripe; none for an entity that bears nothing.
 */
export const ripeness = (entity: Described, now: Time) => {
  const { bears, shakenAt } = components(entity);

  return Option.map(Option.fromUndefinedOr(bears), ({ regrowMs }) =>
    shakenAt === undefined
      ? 1
      : Math.min(1, Math.max(0, (now - shakenAt) / regrowMs))
  );
};
