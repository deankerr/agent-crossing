import * as Predicate from "effect/Predicate";
import * as Schema from "effect/Schema";

import * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";

/** Plain data given with an action or an effect. */
export const Data = Schema.Record(Schema.String, Schema.Json);

/** What an action is aimed at: an entity, by id, or a cell. */
export const Target = Schema.Union([Entity.Id, Cell.Cell]);

/** The kinds of target an action can accept, `none` being no target at all. */
export const Kind = Schema.Literals(["entity", "cell", "none"]);

/** The kind of a target, or `none` when there is none. */
export const kindOf = (target: typeof Target.Type | undefined) => {
  if (target === undefined) {
    return "none" as const;
  }

  return Predicate.isString(target) ? ("entity" as const) : ("cell" as const);
};

/**
 * An action as an effect sends it: what is asked for, by a subject or by
 * nobody, of an entity, a cell or nothing.
 */
export const OfAction = Schema.Struct({
  action: Schema.String,
  data: Data,
  subject: Schema.optionalKey(Entity.Id),
  target: Schema.optionalKey(Target),
});

/**
 * An effect as a cause sends it, or a requirement as its refusal: the
 * effect by name, the entity that plays each of its roles, and its data.
 */
export const OfEffect = Schema.Struct({
  cast: Schema.Record(Schema.String, Entity.Id),
  data: Data,
  effect: Schema.String,
});
