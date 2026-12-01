import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Axe = Prefab.make("axe", {
  ...Label.of("axe"),
  ...Glyph.of("/"),
});
