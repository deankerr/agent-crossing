import * as Arr from "effect/Array";
import * as Formatter from "effect/Formatter";
import * as Record from "effect/Record";

import { Label } from "./components/Label.ts";
import { Producing } from "./components/Producing.ts";
import type * as Entity from "./Entity.ts";
import type * as Event from "./Event.ts";
import * as World from "./World.ts";

type Thing = typeof Entity.Entity.Type;

type State = typeof World.World.Type;

const name = (world: State, entity: Thing) =>
  `${World.read(world, entity, Label) ?? entity.prefab} (${entity.id})`;

const changed = (change: typeof Event.Change.Type) => {
  if ("schedule" in change) {
    return `schedule ${change.schedule.action} ${Formatter.format(change.schedule.input)} at tick ${change.schedule.at}`;
  }

  if ("create" in change) {
    return `${change.entity}  create ${change.create}`;
  }

  if ("into" in change) {
    return `${change.entity}  into ${change.into}`;
  }

  if ("outOf" in change) {
    return `${change.entity}  out of ${change.outOf}`;
  }

  return "remove" in change
    ? `${change.entity}  remove ${change.remove}`
    : `${change.entity}  set ${change.component}: ${Formatter.format(change.set)}`;
};

const said = (world: State, event: typeof Event.Event.Type) => [
  Arr.join(
    [
      ...(event.subject === undefined ? [] : [name(world, event.subject)]),
      event.verb,
      Arr.join(
        Arr.map(event.objects, (object) => name(world, object)),
        ", "
      ),
    ],
    "  "
  ),
  ...Arr.map(event.changes, (change) => `    ${changed(change)}`),
];

const growth = (world: State, entity: Thing) => {
  const producing = World.read(world, entity, Producing);

  if (producing === undefined) {
    return "";
  }

  const done = Math.round(
    ((world.tick - producing.since) / (producing.due - producing.since)) * 100
  );

  return `  next lot at tick ${producing.due} (${done}%)`;
};

/** One action that ran, as lines: its events, each with its changes, or why it was refused. */
export const ran = (
  world: State,
  one: {
    readonly action: string;
    readonly outcome: typeof Event.Outcome.Type;
    readonly tick: number;
  }
) => [
  `[tick ${one.tick}] ${one.action}`,
  ...("refused" in one.outcome
    ? [`refused: ${one.outcome.refused}`]
    : Arr.flatMap(one.outcome.events, (event) => said(world, event))),
];

/** The whole world, as lines: the tick, every entity, and the schedule. */
export const world = (state: State) => [
  `world at tick ${state.tick}`,
  ...Arr.map(Record.values(state.entities), (entity) => {
    const cell = World.cellOf(state, entity);

    const held = Arr.join(
      Arr.map(entity.inventory, (thing) => name(state, thing)),
      ", "
    );

    return `  ${name(state, entity)}  ${cell === undefined ? "nowhere" : `at ${cell.x},${cell.y}`}${held === "" ? "" : `  holds ${held}`}${growth(state, entity)}`;
  }),
  ...Arr.map(
    state.schedule,
    (entry) =>
      `  scheduled: ${entry.action} ${Formatter.format(entry.input)} at tick ${entry.at}`
  ),
];
