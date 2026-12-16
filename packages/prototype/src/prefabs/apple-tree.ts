import { FellsInto } from "../components/FellsInto.ts";
import { HitPoints } from "../components/HitPoints.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Yields } from "../components/Yields.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const AppleTree = Prefab.make("apple tree", {
  ...FellsInto.of("stump"),
  ...HitPoints.of(3),
  ...IsFlora.of(true),
  ...IsObstacle.of(true),
  ...IsRooted.of(true),
  ...Yields.of(["log", "log"]),
});
