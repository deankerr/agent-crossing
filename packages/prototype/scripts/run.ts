import * as BunFileSystem from "@effect/platform-bun/BunFileSystem";
import * as BunPath from "@effect/platform-bun/BunPath";
import * as BunRuntime from "@effect/platform-bun/BunRuntime";
import * as Arr from "effect/Array";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Formatter from "effect/Formatter";
import * as Layer from "effect/Layer";
import * as Path from "effect/Path";

import * as Scenario from "./lib/scenario.ts";
import { berryBush } from "./scenarios/berry-bush.ts";
import { campfire } from "./scenarios/campfire.ts";
import { chopRefused } from "./scenarios/chop-refused.ts";
import { chopping } from "./scenarios/chopping.ts";
import { digging } from "./scenarios/digging.ts";
import { dugUpTree } from "./scenarios/dug-up-tree.ts";
import { felledByHand } from "./scenarios/felled-by-hand.ts";
import { gone } from "./scenarios/gone.ts";
import { ontoAMushroom } from "./scenarios/onto-a-mushroom.ts";
import { reading } from "./scenarios/reading.ts";
import { sinking } from "./scenarios/sinking.ts";
import { smashing } from "./scenarios/smashing.ts";
import { toldToSink } from "./scenarios/told-to-sink.ts";
import { trampling } from "./scenarios/trampling.ts";
import { twoWaters } from "./scenarios/two-waters.ts";
import { unknownId } from "./scenarios/unknown-id.ts";
import { walking } from "./scenarios/walking.ts";
import { waterByCampfire } from "./scenarios/water-by-campfire.ts";

// Every scenario by name, in the order they run.
const scenarios = [
  ["walking", walking],
  ["sinking", sinking],
  ["told-to-sink", toldToSink],
  ["gone", gone],
  ["two-waters", twoWaters],
  ["campfire", campfire],
  ["water-by-campfire", waterByCampfire],
  ["unknown-id", unknownId],
  ["chopping", chopping],
  ["chop-refused", chopRefused],
  ["felled-by-hand", felledByHand],
  ["smashing", smashing],
  ["berry-bush", berryBush],
  ["digging", digging],
  ["dug-up-tree", dugUpTree],
  ["reading", reading],
  ["trampling", trampling],
  ["onto-a-mushroom", ontoAMushroom],
] as const;

const names = Arr.map(scenarios, ([name]) => name);

// Every scenario, or only those named as arguments. Each one played is
// printed as curated text, and written to `out/` twice, replacing the files
// from the run before: the text as `<name>.txt`, and the simulation's own
// data as `<name>.json`.
const main = Effect.gen(function* () {
  const asked = Arr.drop(process.argv, 2);

  const unknown = Arr.filter(
    asked,
    (name) => !Arr.some(names, (known) => known === name)
  );

  if (Arr.isArrayNonEmpty(unknown)) {
    return yield* Effect.fail(
      `There is no scenario ${Arr.join(unknown, ", ")}. The scenarios are: ${Arr.join(names, ", ")}.`
    );
  }

  const chosen = Arr.isArrayNonEmpty(asked)
    ? Arr.filter(scenarios, ([name]) =>
        Arr.some(asked, (each) => each === name)
      )
    : scenarios;

  const files = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = path.join(import.meta.dirname, "../out");

  yield* files.makeDirectory(directory, { recursive: true });

  const shown = Arr.map(chosen, ([name, scenario]) => {
    const played = Scenario.play(scenario);

    return {
      data: Formatter.formatJson(played, { space: 2 }),
      name,
      text: Scenario.show(played),
    };
  });

  for (const { data, name, text } of shown) {
    yield* files.writeFileString(
      path.join(directory, `${name}.txt`),
      `${text}\n`
    );
    yield* files.writeFileString(
      path.join(directory, `${name}.json`),
      `${data}\n`
    );
  }

  yield* Console.log(
    Arr.join(
      Arr.map(shown, ({ text }) => text),
      "\n\n"
    )
  );

  yield* Console.log(
    `\nWrote ${shown.length} as .txt and .json to ${directory}`
  );
});

BunRuntime.runMain(
  main.pipe(Effect.provide(Layer.mergeAll(BunFileSystem.layer, BunPath.layer)))
);
