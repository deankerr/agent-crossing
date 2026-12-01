import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import { Produces } from "../components/Produces.ts";
import { Sheds } from "../components/Sheds.ts";
import * as Prefab from "../primitives/Prefab.ts";
import { Berry } from "./berry.ts";

export const BerryBush = Prefab.make("berry bush", {
  ...Label.of("berry bush"),
  ...Glyph.of("Q"),
  ...Sheds.of(true),
  ...Produces.of({ every: 2, count: 4, prefab: Berry.name }),
});
