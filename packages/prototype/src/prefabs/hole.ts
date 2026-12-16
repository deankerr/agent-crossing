import { IsHole } from "../components/IsHole.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Hole = Prefab.make("hole", { ...IsHole.of(true) });
