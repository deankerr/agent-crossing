import * as Arr from "effect/Array";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";

import type * as Action from "../src/Action.ts";
import { Move } from "../src/actions/Move.ts";
import { Place } from "../src/actions/Place.ts";
import { Produce } from "../src/actions/Produce.ts";
import { Shake } from "../src/actions/Shake.ts";
import { Wait } from "../src/actions/Wait.ts";
import * as Game from "../src/Game.ts";
import { Acorn } from "../src/prefabs/acorn.ts";
import { AppleTree } from "../src/prefabs/apple-tree.ts";
import { Apple } from "../src/prefabs/apple.ts";
import { BerryBush } from "../src/prefabs/berry-bush.ts";
import { Berry } from "../src/prefabs/berry.ts";
import { Character } from "../src/prefabs/character.ts";
import { Oak } from "../src/prefabs/oak.ts";
import { Rock } from "../src/prefabs/rock.ts";
import * as Text from "../src/Text.ts";

let game = Game.make({
  actions: [Move, Place, Produce, Shake, Wait],
  prefabs: [Acorn, Apple, AppleTree, Berry, BerryBush, Character, Oak, Rock],
});

const lines: string[] = [];

const act = (
  title: string,
  action: ReturnType<typeof Action.make>,
  input: typeof Action.Input.Type
) => {
  const before = game.world;
  const result = Game.perform(game, action, input);

  ({ game } = result);
  lines.push(
    `== ${title}`,
    ...Arr.flatMap(result.ran, (ran) => Text.ran(before, ran)),
    ...Text.world(game.world),
    ""
  );

  return result.made[0] ?? "";
};

const tree = act("An edit places an apple tree.", Place, {
  cell: { x: 6, y: 7 },
  prefab: AppleTree.name,
});

const oak = act("An edit places an oak.", Place, {
  cell: { x: 2, y: 2 },
  prefab: Oak.name,
});

const bush = act("An edit places a berry bush.", Place, {
  cell: { x: 6, y: 10 },
  prefab: BerryBush.name,
});

act("An edit places a rock.", Place, {
  cell: { x: 4, y: 8 },
  prefab: Rock.name,
});

const luna = act("An edit places a character.", Place, {
  cell: { x: 6, y: 8 },
  prefab: Character.name,
});

act("Luna shakes the apple tree, too early.", Shake, {
  subject: luna,
  target: tree,
});

act("Luna waits.", Wait, { subject: luna });

act("Luna waits.", Wait, { subject: luna });

act("Luna shakes the apple tree.", Shake, { subject: luna, target: tree });

act("Luna tries to walk into the rock's cell.", Move, {
  cell: { x: 4, y: 8 },
  subject: luna,
});

act("Luna steps south.", Move, { cell: { x: 6, y: 9 }, subject: luna });

act("Luna shakes the berry bush.", Shake, { subject: luna, target: bush });

act("Luna shakes the oak.", Shake, { subject: luna, target: oak });

act("Luna waits.", Wait, { subject: luna });

await Effect.runPromise(Console.log(Arr.join(lines, "\n")));
