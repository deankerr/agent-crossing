import { IsSmall } from "../components/IsSmall.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Mushroom = Prefab.make("mushroom", { ...IsSmall.of(true) });
