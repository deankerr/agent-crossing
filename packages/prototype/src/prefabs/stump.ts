import { Glyph } from "../components/Glyph.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Stump = Prefab.make("stump", {
  ...Label.of("tree stump"),
  ...Glyph.of("U"),
  ...IsRooted.of(true),
});
