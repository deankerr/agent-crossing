import { bonk } from "./actions/Bonk.ts";
import { bounce } from "./actions/Bounce.ts";
import { chop } from "./actions/Chop.ts";
import { cook } from "./actions/Cook.ts";
import { dig } from "./actions/Dig.ts";
import { fell } from "./actions/Fell.ts";
import { fill } from "./actions/Fill.ts";
import { land } from "./actions/Land.ts";
import { move } from "./actions/Move.ts";
import { read } from "./actions/Read.ts";
import { sink } from "./actions/Sink.ts";
import { smash } from "./actions/Smash.ts";
import { squash } from "./actions/Squash.ts";
import { trample } from "./actions/Trample.ts";
import type * as Action from "./engine/Action.ts";
import type * as Reaction from "./engine/Reaction.ts";
import { AppleTree } from "./prefabs/apple-tree.ts";
import { Apple } from "./prefabs/apple.ts";
import { BerryBush } from "./prefabs/berry-bush.ts";
import { Berry } from "./prefabs/berry.ts";
import { Campfire } from "./prefabs/campfire.ts";
import { Character as CharacterPrefab } from "./prefabs/character.ts";
import { FlowerPatch } from "./prefabs/flower-patch.ts";
import { Hole } from "./prefabs/hole.ts";
import { Log } from "./prefabs/log.ts";
import { Mushroom } from "./prefabs/mushroom.ts";
import { Pebbles } from "./prefabs/pebbles.ts";
import { Rock } from "./prefabs/rock.ts";
import { Sign } from "./prefabs/sign.ts";
import { Stump } from "./prefabs/stump.ts";
import { Water } from "./prefabs/water.ts";
import type * as Component from "./primitives/Component.ts";
import { Character } from "./reactions/Character.ts";
import { DeepLiquid } from "./reactions/DeepLiquid.ts";
import { Falling } from "./reactions/Falling.ts";
import { Fire } from "./reactions/Fire.ts";
import { Heavy } from "./reactions/Heavy.ts";
import { HitPoints } from "./reactions/HitPoints.ts";
import { Small } from "./reactions/Small.ts";
import { Trampleable } from "./reactions/Trampleable.ts";

/** Every action, by the name a command gives it. */
export const actions = {
  bonk,
  bounce,
  chop,
  cook,
  dig,
  fell,
  fill,
  land,
  move,
  read,
  sink,
  smash,
  squash,
  trample,
} satisfies Record<string, Action.Action>;

/**
 * Every reaction, in the order they are called after an event. Their
 * components hold values of different schemas, so the list is of reactions on
 * any component.
 */
export const reactions: readonly ReturnType<
  typeof Reaction.make<Component.Value>
>[] = [
  HitPoints,
  Falling,
  Small,
  Character,
  Heavy,
  DeepLiquid,
  Fire,
  Trampleable,
];

/** Every prefab. */
export const prefabs = [
  Apple,
  AppleTree,
  Berry,
  BerryBush,
  Campfire,
  CharacterPrefab,
  FlowerPatch,
  Hole,
  Log,
  Mushroom,
  Pebbles,
  Rock,
  Sign,
  Stump,
  Water,
];
