import { BreaksInto } from "../components/BreaksInto.ts";
import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Rock = Prefab.make("rock", {
  ...Label.of("rock"),
  ...Glyph.of("R"),
  ...BreaksInto.of("pebbles"),
});
