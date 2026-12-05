import * as Scenario from "../lib/scenario.ts";
import * as Camp from "../worlds/camp.ts";

export const campfire = Scenario.make(
  "An apple is cooked, steps away, and comes back beside the fire, already cooked; Fred moves beside the fire, and cannot be cooked",
  (simulation) => {
    const { fred, raw } = Camp.build(simulation);

    for (const cell of [
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 3, y: 2 },
    ]) {
      Scenario.send(simulation, { action: "move", actorId: raw, cell });
    }

    Scenario.send(simulation, {
      action: "move",
      actorId: fred,
      cell: { x: 1, y: 2 },
    });
  }
);
