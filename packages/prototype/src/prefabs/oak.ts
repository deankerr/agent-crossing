import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import { Produces } from "../components/Produces.ts";
import { Sheds } from "../components/Sheds.ts";
import * as Prefab from "../primitives/Prefab.ts";
import { Acorn } from "./acorn.ts";

export const Oak = Prefab.make("oak tree", {
  ...Label.of("oak tree"),
  ...Glyph.of("T"),
  ...Sheds.of(true),
  ...Produces.of({ every: 5, count: 2, prefab: Acorn.name }),
});
