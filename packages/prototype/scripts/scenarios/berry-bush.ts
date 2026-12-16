import * as Scenario from "../lib/scenario.ts";
import * as Garden from "../worlds/garden.ts";

export const berryBush = Scenario.make(
  "Luna chops a berry bush once: it is felled, its berries land around it, and nothing is left in its cell",
  (simulation) => {
    const { luna } = Garden.build(simulation, Garden.byTheBush);

    Scenario.send(simulation, {
      action: "chop",
      actorId: luna,
      cell: { x: 5, y: 1 },
    });
  }
);
