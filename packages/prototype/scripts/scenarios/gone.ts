import * as Scenario from "../lib/scenario.ts";
import * as Meadow from "../worlds/meadow.ts";

export const gone = Scenario.make(
  "An apple that has sunk is told to move",
  (simulation) => {
    const { apple } = Meadow.build(simulation);

    Scenario.send(simulation, {
      action: "move",
      actorId: apple,
      cell: { x: 4, y: 2 },
    });

    Scenario.send(simulation, {
      action: "move",
      actorId: apple,
      cell: { x: 5, y: 2 },
    });
  }
);
