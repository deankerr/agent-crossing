import * as Scenario from "../lib/scenario.ts";
import * as Grove from "../worlds/grove.ts";

export const chopping = Scenario.make(
  "Luna chops the apple tree three times; it falls, a log squashes a mushroom and bounces off Luna, and its apples land, one on water and one beside a campfire",
  (simulation) => {
    const { luna } = Grove.build(simulation);

    for (let chop = 0; chop < 3; chop += 1) {
      Scenario.send(simulation, {
        action: "chop",
        actorId: luna,
        cell: { x: 2, y: 2 },
      });
    }
  }
);
