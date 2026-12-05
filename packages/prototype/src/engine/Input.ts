import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Predicate from "effect/Predicate";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";

import * as Entity from "../primitives/Entity.ts";
import * as Send from "./Send.ts";
import type * as SimAction from "./SimAction.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

/** An action as it is asked for from outside, its data left out when empty. */
export const Input = Schema.Struct({
  action: Schema.String,
  data: Schema.optionalKey(Send.Data),
  subject: Schema.optionalKey(Entity.Id),
  target: Schema.optionalKey(Send.Target),
});

/** No action of that name is in the catalog. */
export class UnknownAction extends Schema.TaggedError<
  UnknownAction,
  { readonly brand: unique symbol }
>()("UnknownAction", { action: Schema.String }) {}

/** The subject or the target named is not an entity in the world. */
export class UnknownEntity extends Schema.TaggedError<
  UnknownEntity,
  { readonly brand: unique symbol }
>()("UnknownEntity", { entity: Entity.Id }) {}

/** The action does not accept that kind of target, or no target. */
export class InvalidTarget extends Schema.TaggedError<
  InvalidTarget,
  { readonly brand: unique symbol }
>()("InvalidTarget", {
  accepts: Schema.Array(Send.Kind),
  action: Schema.String,
  target: Schema.optionalKey(Send.Target),
}) {}

/** The data does not parse as the action's data. */
export class InvalidData extends Schema.TaggedError<
  InvalidData,
  { readonly brand: unique symbol }
>()("InvalidData", { action: Schema.String, data: Send.Data }) {}

/** Why an input could not be made into an action. */
export const InputError = Schema.Union([
  UnknownAction,
  UnknownEntity,
  InvalidTarget,
  InvalidData,
]);

type Resolve = (
  actions: readonly ReturnType<typeof SimAction.make>[],
  world: State,
  input: typeof Input.Type,
  order: { readonly number: number; readonly sequence: number }
) => Result.Result<typeof SimAction.Action.Type, typeof InputError.Type>;

/**
 * An input made into an action against the world as it is, numbered and
 * set in its step of the world, or the reason it cannot be.
 */
export const resolve: Resolve = (actions, world, input, order) => {
  const definition = Arr.findFirst(actions, (a) => a.name === input.action);

  if (Option.isNone(definition)) {
    return Result.fail(new UnknownAction({ action: input.action }));
  }

  const { subject, target } = input;

  const unknown = Arr.findFirst(
    [subject, Predicate.isString(target) ? target : undefined],
    (id) => id !== undefined && world.entities[id] === undefined
  );

  if (Option.isSome(unknown) && unknown.value !== undefined) {
    return Result.fail(new UnknownEntity({ entity: unknown.value }));
  }

  const { name, targets } = definition.value;

  if (!Arr.contains(targets, Send.kindOf(target))) {
    return Result.fail(
      target === undefined
        ? new InvalidTarget({ accepts: targets, action: name })
        : new InvalidTarget({ accepts: targets, action: name, target })
    );
  }

  const data = input.data ?? {};

  if (!definition.value.fits(data)) {
    return Result.fail(new InvalidData({ action: name, data }));
  }

  return Result.succeed({ ...input, data, from: "outside", ...order });
};
