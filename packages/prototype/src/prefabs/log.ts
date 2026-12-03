import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Log = Prefab.make("log", {
  ...Label.of("log"),
  ...Glyph.of("="),
});
