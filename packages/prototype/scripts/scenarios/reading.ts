import * as Scenario from "../lib/scenario.ts";
import * as Garden from "../worlds/garden.ts";

export const reading = Scenario.make(
  "Luna reads a sign, then reads at the apple tree, which has nothing written on it",
  (simulation) => {
    const { luna } = Garden.build(simulation, Garden.byTheBush);

    for (const cell of [
      { x: 5, y: 3 },
      { x: 6, y: 2 },
    ]) {
      Scenario.send(simulation, { action: "read", actorId: luna, cell });
    }
  }
);
