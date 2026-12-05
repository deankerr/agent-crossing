import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Predicate from "effect/Predicate";

import * as Cell from "../primitives/Cell.ts";
import * as Change from "./Change.ts";
import type * as Event from "./Event.ts";
import type * as Send from "./Send.ts";
import * as SimAction from "./SimAction.ts";
import type * as SimCause from "./SimCause.ts";
import type * as SimEffect from "./SimEffect.ts";
import * as Space from "./Space.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

type Action = typeof SimAction.Action.Type;

/** The actions, causes and effects the world knows, by the names sends give. */
export interface Catalog {
  readonly actions: readonly ReturnType<typeof SimAction.make>[];
  readonly causes: readonly ReturnType<typeof SimCause.make>[];
  readonly effects: readonly ReturnType<typeof SimEffect.make>[];
}

// The roles a cause's cast names from the action: `subject` from its
// subject, and `target` from its target when that is an entity. Nothing,
// when the cause asks for a subject and the action has none.
const named = (cause: ReturnType<typeof SimCause.make>, action: Action) => {
  const asks = (role: string) => Arr.contains(cause.roles, role);

  const ids: Record<string, string> = {};

  if (asks("subject")) {
    if (action.subject === undefined) {
      return Option.none();
    }

    ids.subject = action.subject;
  }

  if (asks("target") && Predicate.isString(action.target)) {
    ids.target = action.target;
  }

  return Option.some(ids);
};

// Every cell an entity the changes name was at before them, or is at after.
const touched = (
  before: State,
  after: State,
  changes: readonly (typeof Change.Change.Type)[]
) =>
  Arr.dedupeWith(
    Arr.flatMap(changes, (change) =>
      Arr.filter(
        [
          Space.cellOf(before, change.entity),
          Space.cellOf(after, change.entity),
        ],
        (cell) => cell !== undefined
      )
    ),
    Cell.equals
  );

/**
 * Performs one action. If it has a doer who lacks what it needs, its first
 * unmet requirement refuses it, and nothing else happens. Otherwise every
 * cause of the action, in catalog order, is run once for each of its casts,
 * and the effects it gives are applied in order, at once: each that parses
 * changes the world, queues what it sends into the next step, and is one
 * event. Last, every automatic action is queued to every cell the action
 * changed. With `queues` off, nothing is queued.
 *
 * Gives back the world as it is now, the events, the actions queued, and
 * the next number free.
 */
export const perform = (
  catalog: Catalog,
  start: State,
  action: Action,
  next: number,
  queues: boolean
) => {
  let world = start;
  let number = next;
  const events: (typeof Event.Event.Type)[] = [];
  const queued: Action[] = [];
  const changes: (typeof Change.Change.Type)[] = [];

  // Queues an action sent by this one, and gives the number it was given.
  const queue = (send: typeof Send.OfAction.Type) => {
    if (!queues) {
      return [];
    }

    queued.push({
      ...send,
      from: action.number,
      number,
      sequence: action.sequence + 1,
    });
    number += 1;

    return [number - 1];
  };

  // Applies one effect, if it is known and its cast and data parse.
  const apply = (
    send: typeof Send.OfEffect.Type,
    cause?: { readonly cast: Record<string, string>; readonly name: string }
  ) => {
    const result = Option.flatMap(
      Arr.findFirst(catalog.effects, (effect) => effect.name === send.effect),
      (effect) => effect.resolve(world, send)
    );

    if (Option.isNone(result)) {
      return;
    }

    world = Arr.reduce(result.value.changes, world, Change.apply);
    changes.push(...result.value.changes);

    const event = {
      changes: result.value.changes,
      effect: { cast: send.cast, data: send.data, name: send.effect },
      sends: Arr.flatMap(result.value.sends, queue),
    };

    events.push(cause === undefined ? event : { cause, ...event });
  };

  const definition = Arr.findFirst(
    catalog.actions,
    (candidate) => candidate.name === action.action
  );

  const unmet =
    action.subject === undefined
      ? Option.none()
      : Option.flatMap(definition, ({ requirements }) =>
          Arr.findFirst(requirements, (r) => !r.met(world, action))
        );

  if (Option.isSome(unmet)) {
    apply(unmet.value.refusal);
  } else {
    const aim = { cell: SimAction.cellOf(world, action), data: action.data };

    for (const cause of catalog.causes) {
      if (cause.on !== action.action) {
        continue;
      }

      for (const ids of Option.toArray(named(cause, action))) {
        for (const cast of cause.casts(world, ids, aim)) {
          for (const send of cast.run(world)) {
            apply(send, { cast: cast.ids, name: cause.name });
          }
        }
      }
    }
  }

  for (const cell of touched(start, world, changes)) {
    for (const automatic of catalog.actions) {
      if (automatic.automatic) {
        queue({ action: automatic.name, data: {}, target: cell });
      }
    }
  }

  return { events, next: number, queued, world };
};
