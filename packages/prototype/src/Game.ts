import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import type * as Action from "./Action.ts";
import type * as Event from "./Event.ts";
import type * as Prefab from "./Prefab.ts";
import * as World from "./World.ts";

type Act = ReturnType<typeof Action.make>;

type Outcome = typeof Event.Outcome.Type;

interface Ran {
  readonly action: string;
  readonly outcome: Outcome;
  readonly tick: number;
}

/**
 * A world together with the actions that can happen in it. This is the way
 * in: make one, and ask for actions. Nothing outside builds or changes a
 * world by hand.
 */
interface Game {
  readonly actions: readonly Act[];
  readonly world: typeof World.World.Type;
}

/** An empty world at tick 0 that knows these prefabs and these actions. */
export const make = (parts: {
  readonly actions: readonly Act[];
  readonly prefabs: readonly ReturnType<typeof Prefab.make>[];
}) => {
  const game: Game = {
    actions: parts.actions,
    world: {
      entities: {},
      nextId: 1,
      prefabs: Record.fromEntries(
        Arr.map(parts.prefabs, (prefab) => [prefab.name, prefab.components])
      ),
      schedule: [],
      tick: 0,
    },
  };

  return game;
};

const run = (game: Game, name: string, input: typeof Action.Input.Type) => {
  const outcome: Outcome = Option.match(
    Arr.findFirst(game.actions, (action) => action.name === name),
    {
      onNone: () => ({ refused: `no such action: ${name}` }),
      onSome: (action) => action.run(game.world, input),
    }
  );

  return {
    game:
      "refused" in outcome
        ? game
        : {
            ...game,
            world: Arr.reduce(outcome.events, game.world, World.apply),
          },
    ran: { action: name, outcome, tick: game.world.tick } satisfies Ran,
  };
};

const due = (game: Game) =>
  Option.getOrUndefined(
    Arr.findFirst(game.world.schedule, (entry) => entry.at <= game.world.tick)
  );

const created = (ran: readonly Ran[]) =>
  Arr.flatMap(ran, ({ outcome }) =>
    "refused" in outcome
      ? []
      : Arr.flatMap(outcome.events, (event) =>
          Arr.flatMap(event.changes, (change) =>
            "create" in change ? [change.entity] : []
          )
        )
  );

/**
 * Asks for one action, and lets time pass. An action that someone does, and
 * is not refused, takes one tick. Then every scheduled action that is due
 * runs, each with an outcome of its own. Gives back the game as it is now,
 * every action that ran, in order, and the ids of the entities they made.
 */
export const perform = (
  game: Game,
  action: Act,
  input: typeof Action.Input.Type
) => {
  const first = run(game, action.name, input);
  const took = input.subject !== undefined && !("refused" in first.ran.outcome);
  const ran: Ran[] = [first.ran];

  let now: Game = {
    ...first.game,
    world: {
      ...first.game.world,
      tick: first.game.world.tick + (took ? 1 : 0),
    },
  };

  for (let entry = due(now); entry !== undefined; entry = due(now)) {
    const fired = entry;

    const next = run(
      {
        ...now,
        world: {
          ...now.world,
          schedule: Arr.filter(now.world.schedule, (other) => other !== fired),
        },
      },
      fired.action,
      fired.input
    );

    ran.push(next.ran);
    now = next.game;
  }

  return { game: now, made: created(ran), ran };
};
