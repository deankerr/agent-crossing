import * as Scenario from "../lib/scenario.ts";
import * as Garden from "../worlds/garden.ts";

export const trampling = Scenario.make(
  "Luna walks onto a flower patch, which is trampled; she steps off and on again, and it is already trampled; an apple moves onto another patch and tramples nothing",
  (simulation) => {
    const { apple, luna } = Garden.build(simulation, Garden.byTheBush);

    for (const cell of [
      { x: 4, y: 2 },
      { x: 5, y: 2 },
      { x: 4, y: 2 },
    ]) {
      Scenario.send(simulation, { action: "move", actorId: luna, cell });
    }

    Scenario.send(simulation, {
      action: "move",
      actorId: apple,
      cell: { x: 8, y: 5 },
    });
  }
);
