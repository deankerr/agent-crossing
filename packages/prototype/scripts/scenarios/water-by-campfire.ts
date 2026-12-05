import * as Scenario from "../lib/scenario.ts";
import * as Camp from "../worlds/camp.ts";

export const waterByCampfire = Scenario.make(
  "An apple moves onto water beside the campfire: it sinks, then is not there to cook",
  (simulation) => {
    const { sinking } = Camp.build(simulation);

    Scenario.send(simulation, {
      action: "move",
      actorId: sinking,
      cell: { x: 2, y: 1 },
    });
  }
);
