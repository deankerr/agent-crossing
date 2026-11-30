import * as BunFileSystem from "@effect/platform-bun/BunFileSystem";
import * as BunRuntime from "@effect/platform-bun/BunRuntime";
import * as Config from "effect/Config";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Console from "effect/Console";
import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as FetchHttpClient from "effect/http/FetchHttpClient";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import * as Str from "effect/String";

import * as Subscription from "../src/Subscription.ts";

const USAGE = `Calls the Events extension of the MCP server at AGENT_CROSSING_URL and prints what it sends.

Usage:
  bun scripts/events.ts list                                   list the event types
  bun scripts/events.ts follow <name> ['<json arguments>'] [cursor]
      open the event stream and print each item as one line of JSON,
      until the server closes it or it is interrupted, for example
      AGENT_CROSSING_CHARACTER=e42 bun scripts/events.ts follow arrived

Settings, from the environment or the .env at the root of the repository:
  AGENT_CROSSING_URL        the Api, the api address alchemy deploy prints
  AGENT_CROSSING_CHARACTER  a character's id, like e42, to call /mcp/characters/<id> instead of /mcp

Exit status: 0 done, 2 the call itself failed.`;

class Failed extends Data.TaggedError("Failed")<{ readonly message: string }> {}

const failed = (message: string) => Effect.fail(new Failed({ message }));

const decodeArguments = Schema.decodeUnknownResult(
  Schema.fromJsonString(Schema.JsonObject)
);

const argumentsOf = (json: string | undefined) =>
  json === undefined || Str.trim(json) === ""
    ? Effect.succeed<Schema.JsonObject>({})
    : Result.match(decodeArguments(json), {
        onFailure: () =>
          failed(
            `The arguments must be one JSON object, for example '{}'. Got: ${json}`
          ),
        onSuccess: Effect.succeed,
      });

const endpoint = Effect.gen(function* () {
  const url = yield* Config.option(Config.String("AGENT_CROSSING_URL"));

  const character = yield* Config.option(
    Config.String("AGENT_CROSSING_CHARACTER")
  );

  if (Option.isNone(url)) {
    return yield* failed(
      "No Api: set AGENT_CROSSING_URL to the Api's address (http://localhost:1337 under alchemy dev, or the api address a deploy prints), in the environment or in the .env at the root of the repository."
    );
  }

  const base = Str.endsWith("/")(url.value)
    ? Str.slice(0, -1)(url.value)
    : url.value;

  return Option.match(character, {
    onNone: () => `${base}/mcp`,
    onSome: (id) => `${base}/mcp/characters/${id}`,
  });
}).pipe(
  Effect.catchTag("ConfigError", (issue) =>
    failed(`The settings are not readable: ${issue.message}`)
  )
);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const unprintable = (issue: Schema.SchemaError) =>
  new Failed({ message: `The answer is not printable: ${issue.message}` });

const CLIENT = { name: "agent-crossing-events-cli", version: "0.1.0" };

const run = (url: string, command: string, rest: readonly string[]) =>
  Effect.gen(function* () {
    if (command === "list") {
      const listed = yield* Subscription.list({ client: CLIENT, url });
      yield* Console.log(
        yield* Effect.mapError(encodeJson(listed), unprintable)
      );

      return 0;
    }

    if (command !== "follow") {
      return yield* failed(
        `Unknown command ${command}; try: bun scripts/events.ts help`
      );
    }

    const [name, json, cursor] = rest;

    if (name === undefined) {
      return yield* failed(
        "follow needs an event type's name; try: bun scripts/events.ts list"
      );
    }

    yield* Subscription.open({
      arguments: yield* argumentsOf(json),
      client: CLIENT,
      cursor: Option.fromUndefinedOr(cursor),
      name,
      payload: Schema.Json,
      url,
    }).pipe(
      Stream.mapEffect((item) =>
        Effect.mapError(encodeJson(item), unprintable)
      ),
      Stream.runForEach(Console.log)
    );

    return 0;
  }).pipe(
    Effect.catchTag("SubscriptionError", ({ message }) => failed(message))
  );

const main = Effect.gen(function* () {
  const [command, ...rest] = process.argv.slice(2);

  if (command === undefined || command === "help" || command === "--help") {
    yield* Console.log(USAGE);

    return 0;
  }

  return yield* run(yield* endpoint, command, rest);
}).pipe(
  Effect.catchTag("Failed", ({ message }) =>
    Effect.as(Console.error(`events: ${message}`), 2)
  ),
  Effect.flatMap((status) =>
    Effect.sync(() => {
      process.exitCode = status;
    })
  )
);

const dotEnv = ConfigProvider.fromDotEnv({
  path: `${import.meta.dirname}/../../../.env`,
}).pipe(Effect.orElseSucceed(() => ConfigProvider.fromUnknown({})));

BunRuntime.runMain(
  main.pipe(
    Effect.provide(
      Layer.mergeAll(
        FetchHttpClient.layer,
        ConfigProvider.layerAdd(dotEnv).pipe(Layer.provide(BunFileSystem.layer))
      )
    )
  )
);
