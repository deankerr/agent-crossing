import { cook } from "./actions/Cook.ts";
import { move } from "./actions/Move.ts";
import { sink } from "./actions/Sink.ts";
import type * as Action from "./engine/Action.ts";
import { AppleTree } from "./prefabs/apple-tree.ts";
import { Apple } from "./prefabs/apple.ts";
import { Campfire } from "./prefabs/campfire.ts";
import { Character } from "./prefabs/character.ts";
import { Water } from "./prefabs/water.ts";
import { DeepLiquid } from "./reactions/DeepLiquid.ts";
import { Fire } from "./reactions/Fire.ts";

/** Every action, by the name a command gives it. */
export const actions = {
  cook,
  move,
  sink,
} satisfies Record<string, Action.Action>;

/** Every reaction, in the order they are called after an event. */
export const reactions = [DeepLiquid, Fire];

/** Every prefab. */
export const prefabs = [Apple, AppleTree, Campfire, Character, Water];
