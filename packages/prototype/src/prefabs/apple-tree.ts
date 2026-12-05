import { Glyph } from "../components/Glyph.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { IsTree } from "../components/IsTree.ts";
import { Label } from "../components/Label.ts";
import { Products } from "../components/Products.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const AppleTree = Prefab.make("apple tree", {
  ...Label.of("apple tree"),
  ...Glyph.of("P"),
  ...IsFlora.of(true),
  ...IsTree.of(true),
  ...IsRooted.of(true),
  ...Products.of(["apple", "apple", "apple"]),
});
