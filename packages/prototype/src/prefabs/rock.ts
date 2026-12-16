import { BreaksInto } from "../components/BreaksInto.ts";
import { IsObstacle } from "../components/IsObstacle.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Rock = Prefab.make("rock", {
  ...BreaksInto.of("pebbles"),
  ...IsObstacle.of(true),
});
