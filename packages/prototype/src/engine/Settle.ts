import * as Arr from "effect/Array";

import * as Cell from "../primitives/Cell.ts";
import * as Apply from "./Apply.ts";
import type * as Cast from "./Cast.ts";
import type * as Check from "./Check.ts";
import type * as Event from "./Event.ts";
import * as Space from "./Space.ts";
import type * as World from "./World.ts";

type State = typeof World.World.Type;

type Happening = typeof Event.Event.Type;

type Checks = readonly ReturnType<typeof Check.make>[];

interface Settled extends Happening {
  readonly checks: readonly {
    readonly cell: typeof Cell.Cell.Type;
    readonly check: string;
    readonly found: readonly {
      readonly cast: typeof Cast.Ids.Type;
      readonly events: readonly Settled[];
    }[];
  }[];
}

type Settle = (
  checks: Checks,
  world: State,
  happening: Happening
) => { readonly settled: Settled; readonly world: State };

const touched = (before: State, after: State, happening: Happening) =>
  Arr.dedupeWith(
    Arr.flatMap(happening.changes, (change) =>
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
 * Applies an event, then runs every check at every cell the event touched:
 * each cell an entity it changed was at or is at now. What a check says
 * happened is settled in turn, each event with all that follows from it
 * before the next. Gives back the world as it is now, and the event with the
 * receipt of every check that was run for it, those that found nothing
 * included.
 */
export const event: Settle = (checks, world, happening) => {
  const applied = Apply.event(world, happening);

  const runs = Arr.flatMap(touched(world, applied, happening), (cell) =>
    Arr.map(checks, (check) => ({ cell, check }))
  );

  const [now, receipts] = Arr.mapAccum(runs, applied, (before, run) => {
    const [after, found] = Arr.mapAccum(
      run.check.run(before, run.cell),
      before,
      (during, match) => {
        const [next, events] = Arr.mapAccum(
          match.events,
          during,
          (current, following) => {
            const result = event(checks, current, following);

            return [result.world, result.settled];
          }
        );

        return [next, { cast: match.cast, events }];
      }
    );

    return [after, { cell: run.cell, check: run.check.name, found }];
  });

  return { settled: { ...happening, checks: receipts }, world: now };
};
