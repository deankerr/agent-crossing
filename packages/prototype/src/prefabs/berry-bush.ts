import { Glyph } from "../components/Glyph.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Label } from "../components/Label.ts";
import { Products } from "../components/Products.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const BerryBush = Prefab.make("berry bush", {
  ...Label.of("berry bush"),
  ...Glyph.of("Q"),
  ...IsFlora.of(true),
  ...IsRooted.of(true),
  ...Products.of(["berry", "berry"]),
});
