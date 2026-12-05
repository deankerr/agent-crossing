import { IsFire } from "../components/IsFire.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Campfire = Prefab.make("campfire", {
  ...IsFire.of(true),
  ...IsObstacle.of(true),
});
