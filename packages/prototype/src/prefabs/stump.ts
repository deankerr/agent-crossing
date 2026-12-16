import { IsObstacle } from "../components/IsObstacle.ts";
import { IsRooted } from "../components/IsRooted.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Stump = Prefab.make("stump", {
  ...IsObstacle.of(true),
  ...IsRooted.of(true),
});
