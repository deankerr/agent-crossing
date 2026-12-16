import * as Scenario from "../lib/scenario.ts";
import * as Grove from "../worlds/grove.ts";

export const chopRefused = Scenario.make(
  "Fred, beside the tree, has no axe to chop it; Luna steps back and chops from two cells away",
  (simulation) => {
    const { luna } = Grove.build(simulation);

    const fred = simulation.create("character", {
      name: "Fred",
      where: { x: 2, y: 3 },
    });

    Scenario.send(simulation, {
      action: "chop",
      actorId: fred,
      cell: { x: 2, y: 2 },
    });

    Scenario.send(simulation, {
      action: "move",
      actorId: luna,
      cell: { x: 2, y: 0 },
    });

    Scenario.send(simulation, {
      action: "chop",
      actorId: luna,
      cell: { x: 2, y: 2 },
    });
  }
);
