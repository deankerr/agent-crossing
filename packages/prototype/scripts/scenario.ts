import * as Arr from "effect/Array";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as Formatter from "effect/Formatter";
import * as Str from "effect/String";

import * as Game from "../src/Game.ts";

const game = Game.make();

const lines: string[] = [];

const rule = Str.repeat(72)("─");

const act = (...ask: Parameters<typeof game.act>) => {
  const [name, input] = ask;
  const result = game.act(...ask);
  const now = game.look();

  lines.push(
    rule,
    `\n> ${name} ${Formatter.format(input)}`,
    "",
    ...Arr.flatMap(result.ran, (ran, index) => [
      `EVENTS  tick ${ran.tick}, ${ran.action}${index === 0 ? "" : " (scheduled)"}`,
      ...(ran.refused === undefined ? [] : [`  ${ran.refused.text}`]),
      ...Arr.flatMap(ran.events, (event) => [
        `  ${event.text}`,
        ...Arr.map(event.changes, (change) => `      - ${change.text}`),
      ]),
      "",
    ]),
    `WORLD  tick ${now.tick}`,
    ...Arr.map(now.entities, (entity) => `  ${entity.text}`),
    "",
    "SCHEDULE",
    ...(now.schedule.length === 0
      ? ["  Nothing is scheduled."]
      : Arr.map(now.schedule, (entry) => `  ${entry.text}`)),
    ""
  );

  return result.ran[0]?.made[0] ?? "";
};

const tree = act("place", {
  cell: { x: 6, y: 7 },
  prefab: "apple tree",
});

const oak = act("place", {
  cell: { x: 2, y: 2 },
  prefab: "oak tree",
});

const bush = act("place", {
  cell: { x: 6, y: 10 },
  prefab: "berry bush",
});

act("place", {
  cell: { x: 4, y: 8 },
  prefab: "rock",
});

const luna = act("place", {
  cell: { x: 6, y: 8 },
  name: "Luna",
  prefab: "character",
});

act("shake", {
  subject: luna,
  target: tree,
});

act("wait", { subject: luna });

act("wait", { subject: luna });

act("shake", { subject: luna, target: tree });

act("move", {
  cell: { x: 4, y: 8 },
  subject: luna,
});

act("move", { cell: { x: 6, y: 9 }, subject: luna });

act("shake", { subject: luna, target: bush });

act("shake", { subject: luna, target: oak });

act("wait", { subject: luna });

await Effect.runPromise(Console.log(Arr.join(lines, "\n")));
