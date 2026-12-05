import { Glyph } from "../components/Glyph.ts";
import { IsFlora } from "../components/IsFlora.ts";
import { IsRooted } from "../components/IsRooted.ts";
import { IsTree } from "../components/IsTree.ts";
import { Label } from "../components/Label.ts";
import { Products } from "../components/Products.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Oak = Prefab.make("oak tree", {
  ...Label.of("oak tree"),
  ...Glyph.of("T"),
  ...IsFlora.of(true),
  ...IsTree.of(true),
  ...IsRooted.of(true),
  ...Products.of(["acorn"]),
});
