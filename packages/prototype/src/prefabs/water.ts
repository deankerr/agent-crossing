import { Glyph } from "../components/Glyph.ts";
import { IsWater } from "../components/IsWater.ts";
import { Label } from "../components/Label.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Water = Prefab.make("water", {
  ...Label.of("water"),
  ...Glyph.of("~"),
  ...IsWater.of(true),
});
