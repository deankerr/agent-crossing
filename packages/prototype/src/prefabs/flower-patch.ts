import { Glyph } from "../components/Glyph.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Label } from "../components/Label.ts";
import { TramplesInto } from "../components/TramplesInto.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const FlowerPatch = Prefab.make("flower patch", {
  ...Label.of("flower patch"),
  ...Glyph.of("*"),
  ...IsFlora.of(true),
  ...IsRooted.of(true),
  ...TramplesInto.of("trampled flowers"),
});
