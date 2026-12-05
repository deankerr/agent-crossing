import { Glyph } from "../components/Glyph.ts";
import { IsCharacter } from "../components/IsCharacter.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Character = Prefab.make("character", {
  ...Label.of("character"),
  ...Glyph.of("@"),
  ...IsCharacter.of(true),
});
