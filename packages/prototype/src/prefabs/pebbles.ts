import { IsSmall } from "../components/IsSmall.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Pebbles = Prefab.make("pebbles", { ...IsSmall.of(true) });
