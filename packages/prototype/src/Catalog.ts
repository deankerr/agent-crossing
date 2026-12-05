import { Chop } from "./actions/Chop.ts";
import { Dig } from "./actions/Dig.ts";
import { Look as LookAction } from "./actions/Look.ts";
import { Meet } from "./actions/Meet.ts";
import { Move as MoveAction } from "./actions/Move.ts";
import { Put as PutAction } from "./actions/Put.ts";
import { Read as ReadAction } from "./actions/Read.ts";
import { Smash as SmashAction } from "./actions/Smash.ts";
import { Break } from "./causes/Break.ts";
import { CutDown } from "./causes/CutDown.ts";
import { DigUp } from "./causes/DigUp.ts";
import { Look as LookCause } from "./causes/Look.ts";
import { Move as MoveCause } from "./causes/Move.ts";
import { Put as PutCause } from "./causes/Put.ts";
import { Read as ReadCause } from "./causes/Read.ts";
import { Sink } from "./causes/Sink.ts";
import { Smash as SmashCause } from "./causes/Smash.ts";
import { Trample } from "./causes/Trample.ts";
import { Become } from "./effects/Become.ts";
import { Move as MoveEffect } from "./effects/Move.ts";
import { Put as PutEffect } from "./effects/Put.ts";
import { Refuse } from "./effects/Refuse.ts";
import { Remove } from "./effects/Remove.ts";
import { Scatter } from "./effects/Scatter.ts";
import { Show } from "./effects/Show.ts";
import { Tell } from "./effects/Tell.ts";
import { Acorn } from "./prefabs/acorn.ts";
import { AppleTree } from "./prefabs/apple-tree.ts";
import { Apple } from "./prefabs/apple.ts";
import { BerryBush } from "./prefabs/berry-bush.ts";
import { Berry } from "./prefabs/berry.ts";
import { Campfire } from "./prefabs/campfire.ts";
import { Character } from "./prefabs/character.ts";
import { Flame } from "./prefabs/flame.ts";
import { FlowerPatch } from "./prefabs/flower-patch.ts";
import { Log } from "./prefabs/log.ts";
import { Oak } from "./prefabs/oak.ts";
import { Pebbles } from "./prefabs/pebbles.ts";
import { Rock } from "./prefabs/rock.ts";
import { Sign } from "./prefabs/sign.ts";
import { Stump } from "./prefabs/stump.ts";
import { TallGrass } from "./prefabs/tall-grass.ts";
import { TrampledFlowers } from "./prefabs/trampled-flowers.ts";
import { Water } from "./prefabs/water.ts";

/** Every action, in the order the automatic ones are sent to a cell. */
export const actions = [
  Chop,
  Dig,
  SmashAction,
  MoveAction,
  ReadAction,
  LookAction,
  PutAction,
  Meet,
];

/** Every cause, in the order the causes of one action are run. */
export const causes = [
  CutDown,
  DigUp,
  SmashCause,
  Break,
  Sink,
  Trample,
  MoveCause,
  ReadCause,
  LookCause,
  PutCause,
];

/** Every effect. */
export const effects = [
  Remove,
  Become,
  PutEffect,
  Scatter,
  MoveEffect,
  Tell,
  Show,
  Refuse,
];

/** Every prefab. */
export const prefabs = [
  Acorn,
  Apple,
  AppleTree,
  Berry,
  BerryBush,
  Campfire,
  Character,
  Flame,
  FlowerPatch,
  Log,
  Oak,
  Pebbles,
  Rock,
  Sign,
  Stump,
  TallGrass,
  TrampledFlowers,
  Water,
];
