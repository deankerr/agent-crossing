import * as Scenario from "../lib/scenario.ts";
import * as Garden from "../worlds/garden.ts";

export const digging = Scenario.make(
  "Luna digs a hole in an empty cell and fills it, cannot dig in water, and digs up a stump into her pockets, leaving a hole",
  (simulation) => {
    const { luna } = Garden.build(simulation, Garden.byTheRock);

    for (const [action, cell] of [
      ["dig", { x: 0, y: 2 }],
      ["fill", { x: 0, y: 2 }],
      ["dig", { x: 2, y: 2 }],
      ["dig", { x: 1, y: 3 }],
    ] as const) {
      Scenario.send(simulation, { action, actorId: luna, cell });
    }
  }
);
