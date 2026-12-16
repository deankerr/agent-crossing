import * as Scenario from "../lib/scenario.ts";
import * as Grove from "../worlds/grove.ts";

export const felledByHand = Scenario.make(
  "The script fells the lone apple tree, with nobody near it and no chop",
  (simulation) => {
    const { lone } = Grove.build(simulation);

    Scenario.send(simulation, {
      action: "fell",
      actorId: lone,
      cell: { x: 8, y: 2 },
    });
  }
);
