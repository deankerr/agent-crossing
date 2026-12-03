import { Glyph } from "../components/Glyph.ts";
import { Label } from "../components/Label.ts";
import { Sinkable } from "../components/Sinkable.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Apple = Prefab.make("apple", {
  ...Label.of("apple"),
  ...Glyph.of("a"),
  ...Sinkable.of(true),
});
