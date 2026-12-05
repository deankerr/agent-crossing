import { IsDeepLiquid } from "../components/IsDeepLiquid.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Water = Prefab.make("water", { ...IsDeepLiquid.of(true) });
