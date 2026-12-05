import { Glyph } from "../components/Glyph.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const TrampledFlowers = Prefab.make("trampled flowers", {
  ...Label.of("trampled flowers"),
  ...Glyph.of(","),
  ...IsFlora.of(true),
  ...IsRooted.of(true),
});
