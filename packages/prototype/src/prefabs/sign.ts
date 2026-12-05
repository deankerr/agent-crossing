import { Glyph } from "../components/Glyph.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Sign = Prefab.make("sign", {
  ...Label.of("sign"),
  ...Glyph.of("S"),
  ...IsRooted.of(true),
});
