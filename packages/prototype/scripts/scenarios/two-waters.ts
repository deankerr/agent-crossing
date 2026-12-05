import * as Scenario from "../lib/scenario.ts";
import * as Pool from "../worlds/pool.ts";

export const twoWaters = Scenario.make(
  "An apple moves onto two waters: each tries to sink it, one does",
  (simulation) => {
    const { apple, pool } = Pool.build(simulation);

    Scenario.send(simulation, { action: "move", actorId: apple, cell: pool });
  }
);
