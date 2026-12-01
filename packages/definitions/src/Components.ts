import * as Schema from "effect/Schema";

import * as Level from "./Level.ts";
import * as Model from "./Model.ts";
import * as Palette from "./Palette.ts";

const TEXT_MAX_LENGTH = 280;
const NOUN_MAX_LENGTH = 40;
const NAME_MAX_LENGTH = 40;

const trimmedText = (maximum: number) =>
  Schema.Trim.check(Schema.isMinLength(1), Schema.isMaxLength(maximum));

const Text = trimmedText(TEXT_MAX_LENGTH);

const Noun = trimmedText(NOUN_MAX_LENGTH);

/** What one entity is called, to tell it from others of its sort: "Luna". */
export const Name = trimmedText(NAME_MAX_LENGTH);

const Glyph = Schema.String.check(Schema.isPattern(/^[!-~]$/u));

/** How an agent reads an entity: "a birch tree", drawn as `I`. */
export const Label = Schema.Struct({
  noun: Noun,
  plural: Schema.optionalKey(Noun),
  glyph: Glyph,
});

/**
 * A slot of a cell that at most one entity may fill. Entities without a
 * layer share their cell freely.
 */
export const Layer = Schema.Literals(["floor", "liquid", "cover", "object"]);

/** A place an entity can be: land is a floor with no liquid over it. */
export const Place = Schema.Literals(["land", "water"]);

const Marker = Schema.Literal(true);

/**
 * What an entity grows: the name of a prefab, how many at a time, and how
 * long they take to grow back after they fall. Any string here, since the
 * prefabs are defined after the components.
 */
export const Bears = Schema.Struct({
  prefab: Schema.String.check(Schema.isMinLength(1)),
  count: Schema.Int.check(Schema.isGreaterThan(0)),
  regrowMs: Schema.Int.check(Schema.isGreaterThan(0)),
});

/** The shades an entity gives to named parts of its model. */
export const Colors = Schema.Record(Model.PartName, Palette.Shade);

/**
 * The closed set of components, as one bag of optional keys. Rules and
 * renderers ask about components, never about prefab names.
 */
export const Components = Schema.Struct({
  label: Schema.optionalKey(Label),
  layer: Schema.optionalKey(Layer),
  /** Where the entity can be. Floors and liquids have none. */
  habitat: Schema.optionalKey(Schema.NonEmptyArray(Place)),
  /** It is in the way: nothing can move into its cell. */
  obstacle: Schema.optionalKey(Marker),
  /** An agent controls it. */
  character: Schema.optionalKey(Marker),
  name: Schema.optionalKey(Name),
  model: Schema.optionalKey(Model.Model),
  colors: Schema.optionalKey(Colors),
  text: Schema.optionalKey(Text),
  /** What the entity grows, which falls when it is shaken. */
  bears: Schema.optionalKey(Bears),
  /** When the entity was last shaken, in milliseconds since the epoch. Absent if it never was. */
  shakenAt: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))
  ),
  /** Stored by each floor and liquid; no prefab sets it. */
  level: Schema.optionalKey(Level.Level),
});
