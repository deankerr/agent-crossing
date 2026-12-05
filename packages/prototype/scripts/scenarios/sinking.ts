import * as Scenario from "../lib/scenario.ts";
import * as Meadow from "../worlds/meadow.ts";

export const sinking = Scenario.make(
  "An apple moves onto water and sinks; Luna moves onto water and stays",
  (simulation) => {
    const { apple, luna } = Meadow.build(simulation);

    Scenario.send(simulation, {
      action: "move",
      actorId: apple,
      cell: { x: 4, y: 2 },
    });

    Scenario.send(simulation, {
      action: "move",
      actorId: luna,
      cell: { x: 3, y: 2 },
    });

    Scenario.send(simulation, {
      action: "move",
      actorId: luna,
      cell: { x: 4, y: 2 },
    });
  }
);
