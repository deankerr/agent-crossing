import { Glyph } from "../components/Glyph.ts";
import { HitPoints } from "../components/HitPoints.ts";
import { Label } from "../components/Label.ts";
import { Remains } from "../components/Remains.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const AppleTree = Prefab.make("apple tree", {
  ...Label.of("apple tree"),
  ...Glyph.of("P"),
  ...HitPoints.of(3),
  ...Remains.of({
    left: "stump",
    scattered: ["log", "log", "apple", "apple", "apple"],
  }),
});
