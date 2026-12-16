import { HitPoints } from "../components/HitPoints.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsRooted } from "../components/IsRooted.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const BerryBush = Prefab.make("berry bush", {
  ...HitPoints.of(1),
  ...IsFlora.of(true),
  ...IsRooted.of(true),
});
