import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import { Produces } from "../components/Produces.ts";
import { Sheds } from "../components/Sheds.ts";
import * as Prefab from "../primitives/Prefab.ts";
import { Apple } from "./apple.ts";

export const AppleTree = Prefab.make("apple tree", {
  ...Label.of("apple tree"),
  ...Glyph.of("P"),
  ...Sheds.of(true),
  ...Produces.of({ every: 3, count: 3, prefab: Apple.name }),
});
