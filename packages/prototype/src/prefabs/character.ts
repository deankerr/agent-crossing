import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Character = Prefab.make("character", {
  ...Label.of("character"),
  ...Glyph.of("@"),
});
