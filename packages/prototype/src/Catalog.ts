import { Move } from "./actions/Move.ts";
import { Place } from "./actions/Place.ts";
import { Produce } from "./actions/Produce.ts";
import { Shake } from "./actions/Shake.ts";
import { Wait } from "./actions/Wait.ts";
import { Glyph } from "./components/Glyph.ts";
import { Label } from "./components/Label.ts";
import { Name } from "./components/Name.ts";
import { Produces } from "./components/Produces.ts";
import { Producing } from "./components/Producing.ts";
import { Sheds } from "./components/Sheds.ts";
import { Where } from "./components/Where.ts";
import { Acorn } from "./prefabs/acorn.ts";
import { AppleTree } from "./prefabs/apple-tree.ts";
import { Apple } from "./prefabs/apple.ts";
import { Axe } from "./prefabs/axe.ts";
import { BerryBush } from "./prefabs/berry-bush.ts";
import { Berry } from "./prefabs/berry.ts";
import { Campfire } from "./prefabs/campfire.ts";
import { Character } from "./prefabs/character.ts";
import { Flame } from "./prefabs/flame.ts";
import { Oak } from "./prefabs/oak.ts";
import { Rock } from "./prefabs/rock.ts";
import { Shovel } from "./prefabs/shovel.ts";
import { Sign } from "./prefabs/sign.ts";
import { Stump } from "./prefabs/stump.ts";
import { TallGrass } from "./prefabs/tall-grass.ts";

/** Every action, by the name it is asked for. */
export const actions = {
  move: Move,
  place: Place,
  produce: Produce,
  shake: Shake,
  wait: Wait,
};

/** Every component, in the order an entity's are described. */
export const components = [
  Name,
  Where,
  Producing,
  Label,
  Glyph,
  Produces,
  Sheds,
];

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
  Oak,
  Rock,
  Shovel,
  Sign,
  Stump,
  TallGrass,
];
