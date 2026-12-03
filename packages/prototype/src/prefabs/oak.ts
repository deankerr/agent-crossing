import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Oak = Prefab.make("oak tree", {
  ...Label.of("oak tree"),
  ...Glyph.of("T"),
});
