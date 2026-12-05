import * as BunRuntime from "@effect/platform-bun/BunRuntime";
import * as Arr from "effect/Array";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";

import * as Scenario from "./lib/scenario.ts";
import { campfire } from "./scenarios/campfire.ts";
import { gone } from "./scenarios/gone.ts";
import { sinking } from "./scenarios/sinking.ts";
import { toldToSink } from "./scenarios/told-to-sink.ts";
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
] as const;

const names = Arr.map(scenarios, ([name]) => name);

// Every scenario, or only those named as arguments.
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

  yield* Console.log(
    Arr.join(
      Arr.map(chosen, ([, scenario]) => Scenario.show(scenario)),
      "\n\n"
    )
  );
});

BunRuntime.runMain(main);
