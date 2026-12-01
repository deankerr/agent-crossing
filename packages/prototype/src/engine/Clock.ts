import * as Arr from "effect/Array";
import * as Option from "effect/Option";

import type * as Action from "./Action.ts";
import * as Apply from "./Apply.ts";
import type * as Event from "./Event.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

type Actions = readonly ReturnType<typeof Action.make>[];

interface Ran {
  readonly action: string;
  readonly before: State;
  readonly input: typeof Action.Input.Type;
  readonly outcome: typeof Event.Outcome.Type;
}

const run = (
  actions: Actions,
  world: State,
  name: string,
  input: typeof Action.Input.Type
) => {
  const outcome: typeof Event.Outcome.Type = Option.match(
    Arr.findFirst(actions, (action) => action.name === name),
    {
      onNone: () => ({ refused: `no such action: ${name}` }),
      onSome: (action) => action.run(world, input),
    }
  );

  return {
    ran: { action: name, before: world, input, outcome } satisfies Ran,
    world:
      "refused" in outcome
        ? world
        : Arr.reduce(outcome.events, world, Apply.event),
  };
};

const due = (world: State) =>
  Option.getOrUndefined(
    Arr.findFirst(world.schedule, (entry) => entry.at <= world.tick)
  );

/**
 * Runs one action, and lets time pass. An action that someone does, and is
 * not refused, takes one tick. Then every scheduled action that is due runs,
 * each with an outcome of its own. Gives back the world as it is now, and
 * every action that ran, in order, each with the world it ran in.
 */
export const perform = (
  actions: Actions,
  world: State,
  name: string,
  input: typeof Action.Input.Type
) => {
  const first = run(actions, world, name, input);
  const took = input.subject !== undefined && !("refused" in first.ran.outcome);
  const ran: Ran[] = [first.ran];
  let now: State = { ...first.world, tick: first.world.tick + (took ? 1 : 0) };

  for (let entry = due(now); entry !== undefined; entry = due(now)) {
    const fired = entry;

    const next = run(
      actions,
      {
        ...now,
        schedule: Arr.filter(now.schedule, (other) => other !== fired),
      },
      fired.action,
      fired.input
    );

    ran.push(next.ran);
    now = next.world;
  }

  return { ran, world: now };
};
