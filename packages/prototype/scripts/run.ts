import * as BunFileSystem from "@effect/platform-bun/BunFileSystem";
import * as BunPath from "@effect/platform-bun/BunPath";
import * as BunRuntime from "@effect/platform-bun/BunRuntime";
import * as Arr from "effect/Array";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";

import * as Input from "../src/engine/Input.ts";
import type * as Send from "../src/engine/Send.ts";
import * as Simulation from "../src/Simulation.ts";
import * as View from "./view.ts";

type Target = typeof Send.Target.Type;

type Data = typeof Send.Data.Type;

/** One call to the simulation, as the report gives it. */
type Call =
  | {
      readonly action: string;
      readonly data?: Data;
      readonly send: "edit" | "sendAsAnon" | "sendAsLuna";
      readonly target?: Target;
    }
  | {
      readonly action: string;
      readonly data?: Data;
      readonly send: "sendAs";
      readonly subject: string;
      readonly target?: Target;
    };

const simulation = Simulation.make();

// Makes one call, and gives it with what was performed or why it failed.
const call = (made: Call) => {
  const { action, data, target } = made;

  const result =
    made.send === "sendAs"
      ? simulation.sendAs(made.subject, action, target, data)
      : simulation[made.send](action, target, data);

  return {
    ...made,
    ...Result.match(result, {
      onFailure: (error) => ({
        error: Option.getOrUndefined(
          Schema.encodeOption(Input.InputError)(error)
        ),
      }),
      onSuccess: (performed) => ({ performed }),
    }),
  };
};

// Puts a new entity of a prefab in a cell, with any components of its own.
const put = (x: number, y: number, prefab: string, components?: Data) => ({
  action: "put",
  data: components === undefined ? { prefab } : { components, prefab },
  send: "edit" as const,
  target: { x, y },
});

const luna = (action: string, target?: Target) =>
  target === undefined
    ? ({ action, send: "sendAsLuna" } as const)
    : ({ action, send: "sendAsLuna", target } as const);

const build = Arr.map(
  [
    put(6, 8, "character", {
      hasAxe: true,
      hasShovel: true,
      hasSledgehammer: true,
      name: "Luna",
    }),
    put(9, 8, "character", { name: "Fred" }),
    put(6, 7, "apple tree"),
    put(7, 6, "water"),
    put(5, 8, "rock"),
    put(7, 8, "sign", { message: "Mind the water." }),
    put(6, 9, "flower patch"),
    put(5, 9, "tall grass"),
    put(7, 9, "berry bush"),
    put(9, 9, "water"),
    put(9, 9, "apple"),
  ],
  call
);

const built = simulation.look();

const scenario = Arr.map(
  [
    luna("look"),
    luna("read", "sign-6"),
    luna("chop", "apple-tree-3"),
    luna("dig", "stump-12"),
    luna("smash", "rock-5"),
    luna("smash", { x: 5, y: 8 }),
    luna("chop", "sign-6"),
    {
      action: "chop",
      send: "sendAs",
      subject: "fred-2",
      target: "berry-bush-9",
    },
    luna("chop", "water-10"),
    { action: "chop", send: "sendAsAnon", target: "berry-bush-9" },
    luna("move", { x: 6, y: 9 }),
    {
      action: "move",
      send: "sendAs",
      subject: "apple-17",
      target: { x: 7, y: 6 },
    },
    { action: "meet", send: "sendAsAnon", target: { x: 9, y: 9 } },
    luna("dance"),
    luna("chop", "nothing-99"),
    luna("move", "sign-6"),
  ] satisfies Call[],
  call
);

const end = simulation.look();

const main = Effect.gen(function* () {
  const files = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = path.join(import.meta.dirname, "../out");
  const file = path.join(directory, "run.json");

  yield* files.makeDirectory(directory, { recursive: true });

  const report = yield* Schema.decodeUnknownEffect(
    Schema.Record(Schema.String, Schema.Json)
  )({ build, built, end, scenario });

  yield* files.writeFileString(file, View.format(report));

  yield* Console.log(`Wrote ${file}`);
});

BunRuntime.runMain(
  main.pipe(Effect.provide(Layer.mergeAll(BunFileSystem.layer, BunPath.layer)))
);
