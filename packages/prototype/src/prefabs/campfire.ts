import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Campfire = Prefab.make("campfire", {
  ...Label.of("campfire"),
  ...Glyph.of("x"),
});
