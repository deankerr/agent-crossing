import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const BerryBush = Prefab.make("berry bush", {
  ...Label.of("berry bush"),
  ...Glyph.of("Q"),
});
