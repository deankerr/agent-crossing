import * as Option from "effect/Option";
import * as Predicate from "effect/Predicate";
import * as Schema from "effect/Schema";

import * as Cell from "../primitives/Cell.ts";
import type * as Component from "../primitives/Component.ts";
import * as Send from "./Send.ts";
import * as Space from "./Space.ts";
import * as World from "./World.ts";

type State = typeof World.World.Type;

/**
 * An action resolved against the world, waiting in the queue: its number in
 * order of arrival, the step of the world it belongs to, and the number of
 * the action whose effect sent it.
 */
export const Action = Schema.Struct({
  ...Send.OfAction.fields,
  from: Schema.Union([Schema.Literal("outside"), Schema.Finite]),
  number: Schema.Finite,
  sequence: Schema.Finite,
});

type Asked = typeof Send.OfAction.Type;

/**
 * The cell an action is aimed at: its target, when that is a cell, or the
 * cell its target entity is at.
 */
export const cellOf = (world: State, action: Asked) => {
  const { target } = action;

  if (target === undefined) {
    return;
  }

  return Predicate.isString(target) ? Space.cellOf(world, target) : target;
};

/**
 * What the doer of an action needs, and the effect that refuses the action
 * when it is not met: a refusal with a message of its own.
 */
interface Requirement {
  readonly met: (world: State, action: Asked) => boolean;
  readonly refusal: typeof Send.OfEffect.Type;
}

/** The doer has a component: an axe, to chop. */
export const has = <Value extends Schema.Top>(
  component: ReturnType<typeof Component.make<string, Value>>,
  refusal: typeof Send.OfEffect.Type
) => ({
  met: (world: State, action: Asked) => {
    const subject =
      action.subject === undefined ? undefined : world.entities[action.subject];

    return (
      subject !== undefined &&
      World.read(world, subject, component) !== undefined
    );
  },
  refusal,
});

/**
 * What the action is aimed at is within the doer's reach: at its cell or a
 * cell that touches it. Neither may be nowhere.
 */
export const withinReach = (refusal: typeof Send.OfEffect.Type) => ({
  met: (world: State, action: Asked) => {
    const from =
      action.subject === undefined
        ? undefined
        : Space.cellOf(world, action.subject);

    const to = cellOf(world, action);

    return from !== undefined && to !== undefined && Cell.touches(from, to);
  },
  refusal,
});

/**
 * What is asked for. An action says which kinds of target it accepts, what
 * its data must be, and what its doer needs, in order; an action with no
 * doer needs nothing. One marked automatic is sent by the world to every
 * cell an action changed. Each action has a file of its own under
 * `actions/`, and none is named here.
 */
export const make = <Data>(action: {
  readonly automatic: boolean;
  readonly data: Schema.ConstraintDecoder<Data>;
  readonly name: string;
  readonly requirements: readonly Requirement[];
  readonly targets: readonly (typeof Send.Kind.Type)[];
}) => ({
  automatic: action.automatic,

  /** Whether data given with the action parses. */
  fits: (data: typeof Send.Data.Type) =>
    Option.isSome(Schema.decodeOption(action.data)(data)),

  name: action.name,
  requirements: action.requirements,
  targets: action.targets,
});
