import { Glyph } from "../components/Glyph.ts";
import { IsSmall } from "../components/IsSmall.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Pebbles = Prefab.make("pebbles", {
  ...Label.of("pebbles"),
  ...Glyph.of(":"),
  ...IsSmall.of(true),
});
