import { IsCharacter } from "../components/IsCharacter.ts";
import * as Prefab from "../primitives/Prefab.ts";

export const Character = Prefab.make("character", { ...IsCharacter.of(true) });
