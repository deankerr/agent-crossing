import { Glyph } from "../components/Glyph.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Apple = Prefab.make("apple", {
  ...Label.of("apple"),
  ...Glyph.of("a"),
  ...IsSmall.of(true),
});
