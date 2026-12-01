import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Shovel = Prefab.make("shovel", {
  ...Label.of("shovel"),
  ...Glyph.of("}"),
});
