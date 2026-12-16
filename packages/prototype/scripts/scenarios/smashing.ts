import * as Scenario from "../lib/scenario.ts";
import * as Garden from "../worlds/garden.ts";

export const smashing = Scenario.make(
  "Luna smashes a rock, which breaks into pebbles, and smashes the pebbles, which are gone; Fred has no sledgehammer to smash the stump",
  (simulation) => {
    const { fred, luna } = Garden.build(simulation, Garden.byTheRock);

    for (let smash = 0; smash < 2; smash += 1) {
      Scenario.send(simulation, {
        action: "smash",
        actorId: luna,
        cell: { x: 1, y: 1 },
      });
    }

    Scenario.send(simulation, {
      action: "smash",
      actorId: fred,
      cell: { x: 1, y: 3 },
    });
  }
);
