import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const TallGrass = Prefab.make("tall grass", {
  ...Label.of("tall grass"),
  ...Glyph.of('"'),
});
