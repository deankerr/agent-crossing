import * as Scenario from "../lib/scenario.ts";
import * as Grove from "../worlds/grove.ts";

export const ontoAMushroom = Scenario.make(
  "Luna walks onto the mushroom; walking is not landing, so nothing squashes it",
  (simulation) => {
    const { luna } = Grove.build(simulation);

    Scenario.send(simulation, {
      action: "move",
      actorId: luna,
      cell: { x: 1, y: 1 },
    });
  }
);
