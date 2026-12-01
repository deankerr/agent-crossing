import * as Components from "@agent-crossing/definitions/Components";
import * as Schema from "effect/Schema";

import * as Cell from "./Cell.ts";
import * as Entity from "./Entity.ts";

/** The cell has no floor, so it is not part of the world. */
export class NoFloor extends Schema.TaggedError<
  NoFloor,
  { readonly brand: unique symbol }
>()("NoFloor", { cell: Cell.Cell }) {}

/** The place in the cell is not one the entity's habitat allows. */
export class UnsuitablePlace extends Schema.TaggedError<
  UnsuitablePlace,
  { readonly brand: unique symbol }
>()("UnsuitablePlace", {
  cell: Cell.Cell,
  place: Components.Place,
  habitat: Schema.NonEmptyArray(Components.Place),
}) {}

/** Another entity already fills that layer of the cell. */
export class LayerTaken extends Schema.TaggedError<
  LayerTaken,
  { readonly brand: unique symbol }
>()("LayerTaken", {
  cell: Cell.Cell,
  layer: Components.Layer,
  occupant: Entity.Entity,
}) {}

export class UnknownEntity extends Schema.TaggedError<
  UnknownEntity,
  { readonly brand: unique symbol }
>()("UnknownEntity", { entity: Entity.Id }) {}

/** The entity names no habitat, so it has nowhere it may walk. */
export class NoHabitat extends Schema.TaggedError<
  NoHabitat,
  { readonly brand: unique symbol }
>()("NoHabitat", { entity: Entity.Id }) {}

/** The entity is already at the cell it was asked to walk to. */
export class AlreadyThere extends Schema.TaggedError<
  AlreadyThere,
  { readonly brand: unique symbol }
>()("AlreadyThere", { entity: Entity.Id, cell: Cell.Cell }) {}

/** An obstacle is in the cell, so no character may go into it. */
export class Obstructed extends Schema.TaggedError<
  Obstructed,
  { readonly brand: unique symbol }
>()("Obstructed", { cell: Cell.Cell, obstacle: Entity.Entity }) {}

/** No path leads from where the entity is to the cell, through places its habitat allows and past every obstacle. */
export class NoPath extends Schema.TaggedError<
  NoPath,
  { readonly brand: unique symbol }
>()("NoPath", { entity: Entity.Id, from: Cell.Cell, to: Cell.Cell }) {}

/** The entity is not on the cell of the one acting on it, nor on one of the four cells beside it. */
export class OutOfReach extends Schema.TaggedError<
  OutOfReach,
  { readonly brand: unique symbol }
>()("OutOfReach", { entity: Entity.Id, from: Cell.Cell, to: Cell.Cell }) {}

/** The entity bears nothing, so nothing could fall from it. */
export class BearsNothing extends Schema.TaggedError<
  BearsNothing,
  { readonly brand: unique symbol }
>()("BearsNothing", { entity: Entity.Id }) {}

export const Refusal = Schema.Union([
  NoFloor,
  UnsuitablePlace,
  LayerTaken,
  UnknownEntity,
  NoHabitat,
  AlreadyThere,
  Obstructed,
  NoPath,
  OutOfReach,
  BearsNothing,
]);
