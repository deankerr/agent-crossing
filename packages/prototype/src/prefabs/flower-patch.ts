import { IsTrampleable } from "../components/IsTrampleable.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const FlowerPatch = Prefab.make("flower patch", {
  ...IsTrampleable.of(true),
});
