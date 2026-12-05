import * as Arr from "effect/Array";

import type * as Command from "../../src/engine/Command.ts";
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
  request: Omit<typeof Command.Request.Type, "issuer" | "respondsTo">
) => simulation.send({ ...request, issuer: { external: "script" } });

/**
 * Plays a scenario in a fresh simulation, and gives its title, the record of
 * events, what was thrown if anything was, and the world at the end.
 */
export const show = (scenario: ReturnType<typeof make>) => {
  const simulation = Simulation.make();

  let thrown: readonly string[] = [];

  try {
    scenario.play(simulation);
  } catch (error) {
    thrown = [
      `thrown: ${error instanceof Error ? error.message : "something"}`,
    ];
  }

  return Arr.join(
    [
      `## ${scenario.title}`,
      ...Arr.flatMap(simulation.events(), View.event),
      ...thrown,
      "world:",
      ...View.world(simulation.world()),
    ],
    "\n"
  );
};
