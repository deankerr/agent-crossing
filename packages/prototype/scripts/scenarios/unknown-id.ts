import * as Scenario from "../lib/scenario.ts";
import * as Meadow from "../worlds/meadow.ts";

export const unknownId = Scenario.make(
  "An id the world has never known is told to move, and the send throws",
  (simulation) => {
    Meadow.build(simulation);

    Scenario.send(simulation, {
      action: "move",
      actorId: "duck-99",
      cell: { x: 1, y: 1 },
    });
  }
);
