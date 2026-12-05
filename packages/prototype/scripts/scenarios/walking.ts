import * as Scenario from "../lib/scenario.ts";
import * as Meadow from "../worlds/meadow.ts";

export const walking = Scenario.make(
  "Luna moves to an open cell, into the tree, and tries a diagonal step",
  (simulation) => {
    const { luna } = Meadow.build(simulation);

    for (const cell of [
      { x: 3, y: 2 },
      { x: 3, y: 1 },
      { x: 4, y: 3 },
    ]) {
      Scenario.send(simulation, { action: "move", actorId: luna, cell });
    }
  }
);
