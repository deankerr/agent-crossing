import { Chop } from "./actions/Chop.ts";
import { Fell } from "./checks/Fell.ts";
import { Sink } from "./checks/Sink.ts";
import { Acorn } from "./prefabs/acorn.ts";
import { AppleTree } from "./prefabs/apple-tree.ts";
import { Apple } from "./prefabs/apple.ts";
import { Axe } from "./prefabs/axe.ts";
import { BerryBush } from "./prefabs/berry-bush.ts";
import { Berry } from "./prefabs/berry.ts";
import { Campfire } from "./prefabs/campfire.ts";
import { Character } from "./prefabs/character.ts";
import { Flame } from "./prefabs/flame.ts";
import { Log } from "./prefabs/log.ts";
import { Oak } from "./prefabs/oak.ts";
import { Rock } from "./prefabs/rock.ts";
import { Shovel } from "./prefabs/shovel.ts";
import { Sign } from "./prefabs/sign.ts";
import { Stump } from "./prefabs/stump.ts";
import { TallGrass } from "./prefabs/tall-grass.ts";
import { Water } from "./prefabs/water.ts";

/** Every action, by the name it is asked for. */
export const actions = { chop: Chop };

/** Every check, in the order they are run at a cell. */
export const checks = [Fell, Sink];

/** Every prefab. */
export const prefabs = [
  Acorn,
  Apple,
  AppleTree,
  Axe,
  Berry,
  BerryBush,
  Campfire,
  Character,
  Flame,
  Log,
  Oak,
  Rock,
  Shovel,
  Sign,
  Stump,
  TallGrass,
  Water,
];
