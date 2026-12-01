import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Flame = Prefab.make("flame", {
  ...Label.of("flame"),
  ...Glyph.of("&"),
});
