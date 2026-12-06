import * as Arr from "effect/Array";
import * as Equal from "effect/Equal";
import * as Record from "effect/Record";
import * as String from "effect/String";

import type * as Command from "../../src/engine/Command.ts";
import type * as World from "../../src/engine/World.ts";
import * as Simulation from "../../src/Simulation.ts";
import * as View from "./view.ts";

type Running = ReturnType<typeof Simulation.make>;

/** A situation to play out: a title, and what it does to a simulation. */
export const make = (title: string, play: (simulation: Running) => void) => ({
  play,
  title,
});

/** Sends a command as the script, the stand-in for an outside caller. */
export const send = (
  simulation: Running,
  request: typeof Command.Request.Type
) => simulation.send(request, { external: "script" });

// One entity of a world as the world view shows it, or `unknown`.
const entityLine = (state: typeof World.World.Type, id: string) =>
  Arr.match(
    View.world({
      ...state,
      entities: Record.filter(state.entities, (_, key) => key === id),
    }),
    {
      onEmpty: () => `  ${id} unknown`,
      onNonEmpty: Arr.join("\n"),
    }
  );

/**
 * Plays a scenario in a fresh simulation, and gives the simulation's own
 * data as it stands: the world the record starts from, the record of events,
 * the world at the end, and the world rebuilt by replaying the record over
 * the start. `thrown` is the message of what was thrown, or `null`.
 */
export const play = (scenario: ReturnType<typeof make>) => {
  const simulation = Simulation.make();

  let thrown: string | null = null;

  try {
    scenario.play(simulation);
  } catch (error) {
    thrown = error instanceof Error ? error.message : "something";
  }

  return {
    events: simulation.events(),
    rebuilt: Simulation.replay(simulation.start(), simulation.events()),
    start: simulation.start(),
    thrown,
    title: scenario.title,
    world: simulation.world(),
  };
};

// Whether the world rebuilt from the start and the record is the world as it
// is, and when it is not, each entity that differs, as it is and as rebuilt.
const replayCheck = ({ rebuilt, world: live }: ReturnType<typeof play>) => {
  if (Equal.equals(live, rebuilt)) {
    return ["replay: matches"];
  }

  const ids = Arr.dedupe([
    ...Record.keys(live.entities),
    ...Record.keys(rebuilt.entities),
  ]);

  const differing = Arr.filter(
    ids,
    (id) => !Equal.equals(live.entities[id], rebuilt.entities[id])
  );

  return [
    "replay: differs",
    ...Arr.flatMap(differing, (id) => [
      `  now:     ${String.trimStart(entityLine(live, id))}`,
      `  rebuilt: ${String.trimStart(entityLine(rebuilt, id))}`,
    ]),
  ];
};

/**
 * A played scenario, curated to read: its title, the record of events, what
 * was thrown if anything was, whether replaying the record rebuilds the
 * world, and the world at the end.
 */
export const show = (played: ReturnType<typeof play>) =>
  Arr.join(
    [
      `## ${played.title}`,
      ...Arr.flatMap(played.events, View.event),
      ...(played.thrown === null ? [] : [`thrown: ${played.thrown}`]),
      ...replayCheck(played),
      "world:",
      ...View.world(played.world),
    ],
    "\n"
  );
