import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import { Sinks } from "../components/Sinks.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Water = Prefab.make("water", {
  ...Label.of("water"),
  ...Glyph.of("~"),
  ...Sinks.of(true),
});
