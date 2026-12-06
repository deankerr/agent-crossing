import * as Scenario from "../lib/scenario.ts";
import * as Pool from "../worlds/pool.ts";

export const toldToSink = Scenario.make(
  "A water sharing a cell with another is told to sink, and does; the one left is told to sink, and no other deep liquid is there",
  (simulation) => {
    const { pool, waters } = Pool.build(simulation);

    for (const water of waters) {
      Scenario.send(simulation, { action: "sink", actorId: water, cell: pool });
    }
  }
);
