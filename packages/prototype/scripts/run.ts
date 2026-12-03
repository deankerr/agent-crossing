import * as BunFileSystem from "@effect/platform-bun/BunFileSystem";
import * as BunPath from "@effect/platform-bun/BunPath";
import * as BunRuntime from "@effect/platform-bun/BunRuntime";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";

import * as Report from "../src/Report.ts";
import * as Simulation from "../src/Simulation.ts";

const simulation = Simulation.make();
const before = simulation.look();
const input = { subject: "luna-2", target: "apple-tree-1" };
const result = simulation.act("chop", input);
const after = simulation.look();

const main = Effect.gen(function* () {
  const files = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = path.join(import.meta.dirname, "../out");
  const file = path.join(directory, "chop.json");

  yield* files.makeDirectory(directory, { recursive: true });

  const report = yield* Schema.decodeUnknownEffect(
    Schema.Record(Schema.String, Schema.Json)
  )({ action: "chop", after, before, input, result });

  yield* files.writeFileString(file, Report.format(report));

  yield* Console.log(`Wrote ${file}`);
});

BunRuntime.runMain(
  main.pipe(Effect.provide(Layer.mergeAll(BunFileSystem.layer, BunPath.layer)))
);
