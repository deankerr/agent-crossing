import { IsHeavy } from "../components/IsHeavy.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Log = Prefab.make("log", { ...IsHeavy.of(true) });
