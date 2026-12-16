import * as Scenario from "../lib/scenario.ts";
import * as Garden from "../worlds/garden.ts";

export const dugUpTree = Scenario.make(
  "Luna digs up an apple tree that holds apples: the tree, still holding them, is in her pockets, and a hole is left",
  (simulation) => {
    const { luna } = Garden.build(simulation, Garden.byTheBush);

    Scenario.send(simulation, {
      action: "dig",
      actorId: luna,
      cell: { x: 6, y: 2 },
    });
  }
);
