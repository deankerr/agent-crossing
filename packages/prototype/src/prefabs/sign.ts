import { IsObstacle } from "../components/IsObstacle.ts";
import * as Prefab from "../primitives/Prefab.ts";

/** A sign: its `message` is given when it is built. */
export const Sign = Prefab.make("sign", { ...IsObstacle.of(true) });
