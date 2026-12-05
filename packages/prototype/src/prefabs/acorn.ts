import { Glyph } from "../components/Glyph.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Acorn = Prefab.make("acorn", {
  ...Label.of("acorn"),
  ...Glyph.of("c"),
  ...IsSmall.of(true),
});
