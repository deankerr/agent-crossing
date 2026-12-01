import * as Arr from "effect/Array";
import * as Record from "effect/Record";

import * as Catalog from "./Catalog.ts";
import type * as Action from "./engine/Action.ts";
import * as Apply from "./engine/Apply.ts";
import * as Clock from "./engine/Clock.ts";
import type * as Event from "./engine/Event.ts";
import * as Space from "./engine/Space.ts";
import * as Text from "./engine/Text.ts";
import * as World from "./engine/World.ts";
import type * as Entity from "./primitives/Entity.ts";
import * as Grammar from "./primitives/Grammar.ts";

type State = typeof World.World.Type;

type Thing = typeof Entity.Entity.Type;

const empty: State = {
  entities: {},
  nextId: 1,
  prefabs: Record.fromEntries(
    Arr.map(Catalog.prefabs, (prefab) => [prefab.name, prefab.components])
  ),
  schedule: [],
  tick: 0,
};

const named = (world: State, entity: Thing) => ({
  id: entity.id,
  label: Text.label(world, entity),
});

const told = (before: State, event: typeof Event.Event.Type) => ({
  changes: Arr.mapAccum(event.changes, before, (world, change) => {
    const next = Apply.change(world, change);

    return [
      next,
      { ...change, text: Text.change(next, Catalog.components, change) },
    ];
  })[1],
  objects: Arr.map(event.objects, (object) => named(before, object)),
  subject:
    event.subject === undefined ? undefined : named(before, event.subject),
  text: Text.event(before, event),
  verb: event.verb,
});

const made = (events: readonly (typeof Event.Event.Type)[]) =>
  Arr.flatMap(events, (event) =>
    Arr.flatMap(event.changes, (change) =>
      "create" in change ? [change.entity] : []
    )
  );

const refusal = (
  world: State,
  action: string,
  input: typeof Action.Input.Type,
  reason: string
) => {
  const subject = World.find(world, input.subject);
  const target = World.find(world, input.target);

  return Grammar.sentence([
    subject === undefined ? "nothing" : Text.said(world, [subject]),
    `cannot ${action}${target === undefined ? "" : ` ${Text.said(world, [target])}`}:`,
    reason,
  ]);
};

/**
 * A game: one world, and the only way in to it. Everything it takes and
 * gives back is plain data that could cross a wire, as an MCP tool's would,
 * and what it gives back carries its own wording. It logs nothing.
 *
 * `act` asks for one action by name. It gives back every action that ran
 * because of it, in order: the one asked for, then any that were scheduled
 * and came due. Each has its events, or why it was refused.
 *
 * `look` gives the whole world as it is now: the tick, every entity, and the
 * schedule.
 */
export const make = () => {
  let world = empty;

  return {
    act: (
      name: keyof typeof Catalog.actions,
      input: typeof Action.Input.Type
    ) => {
      const result = Clock.perform(
        Record.values(Catalog.actions),
        world,
        name,
        input
      );

      ({ world } = result);

      return {
        ran: Arr.map(result.ran, (ran) => {
          const events = "refused" in ran.outcome ? [] : ran.outcome.events;

          return {
            action: ran.action,
            events: Arr.mapAccum(events, ran.before, (before, event) => [
              Apply.event(before, event),
              told(before, event),
            ])[1],
            made: made(events),
            refused:
              "refused" in ran.outcome
                ? {
                    reason: ran.outcome.refused,
                    text: refusal(
                      ran.before,
                      ran.action,
                      ran.input,
                      ran.outcome.refused
                    ),
                  }
                : undefined,
            tick: ran.before.tick,
          };
        }),
        tick: world.tick,
      };
    },

    look: () => ({
      entities: Arr.map(Record.values(world.entities), (entity) => ({
        ...named(world, entity),
        cell: Space.cellOf(world, entity),
        holds: Arr.map(entity.inventory, (held) => named(world, held)),
        prefab: entity.prefab,
        text: Text.entity(world, Catalog.components, entity),
      })),
      schedule: Arr.map(world.schedule, (entry) => ({
        ...entry,
        text: Text.change(world, Catalog.components, { schedule: entry }),
      })),
      tick: world.tick,
    }),
  };
};
