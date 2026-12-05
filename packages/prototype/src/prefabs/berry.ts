import { Glyph } from "../components/Glyph.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Berry = Prefab.make("berry", {
  ...Label.of("berry"),
  ...Glyph.of("b"),
  ...IsSmall.of(true),
});
