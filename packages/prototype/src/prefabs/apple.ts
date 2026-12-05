import { IsCookable } from "../components/IsCookable.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Apple = Prefab.make("apple", { ...IsCookable.of(true) });
