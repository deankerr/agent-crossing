import { IsObstacle } from "../components/IsObstacle.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const AppleTree = Prefab.make("apple tree", { ...IsObstacle.of(true) });
