import * as Subscription from "@agent-crossing/mcp-events/Subscription";
import * as WorldView from "@agent-crossing/views/WorldView";
import * as Event from "@agent-crossing/world/Event";
import * as World from "@agent-crossing/world/World";
import * as McpClient from "effect/ai/McpClient";
import * as McpProtocol from "effect/ai/McpProtocol";
import * as Arr from "effect/Array";
import * as Effect from "effect/Effect";
import * as FetchHttpClient from "effect/http/FetchHttpClient";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";

import type { Connection } from "./stream-state.ts";

const FIRST_RETRY_MILLIS = 1000;
const LAST_RETRY_MILLIS = 30_000;

const CLIENT = { name: "agent-crossing-web", version: "0.0.0" };

interface WorldListener {
  readonly onConnection: (connection: Connection) => void;
  /** A whole world, as of the event numbered `cursor`. */
  readonly onWorld: (world: World.World, cursor: number) => void;
  /** The event numbered `seq` happened. */
  readonly onEvent: (seq: number, event: typeof Event.Event.Type) => void;
}

/** Starts a stream that keeps reporting to the listener. */
export type WorldStream = (listener: WorldListener) => void;

export const mcpUrl = (worldUrl: URL) => new URL("mcp", worldUrl);

const retryMillis = (failures: number) =>
  Math.min(LAST_RETRY_MILLIS, FIRST_RETRY_MILLIS * 2 ** Math.max(0, failures));

const decodeSeq = Schema.decodeUnknownEffect(
  Schema.FiniteFromString.pipe(Schema.decodeTo(Event.Seq))
);

const viewWorld = (url: URL) =>
  Effect.gen(function* () {
    const client = yield* McpClient.McpClient;
    const tools = yield* client.listTools();

    const tool = yield* Effect.fromOption(
      Arr.findFirst(tools, ({ name }) => name === "view_world")
    );

    return yield* client.callTool({ schema: WorldView.WorldView, tool });
  }).pipe(
    Effect.provide(
      McpClient.layerHttp({
        ...CLIENT,
        protocol: McpProtocol.v2026_07_28,
        url,
      })
    )
  );

const logLost = (what: string, error: { readonly message: string }) =>
  Effect.logWarning(what, error.message).pipe(
    Effect.annotateLogs({ source: "agent-crossing-web" })
  );

/**
 * The Api's MCP endpoint, read like any other client's: the whole world by
 * `view_world`, then its history from that world's cursor by the event type
 * `happened`. A lost connection follows again from the last event seen, after
 * a growing delay; the world is read again only when the server says it
 * skipped events.
 */
export const liveStream = (url: URL) => {
  const stream: WorldStream = (listener) => {
    const program = Effect.gen(function* () {
      let failures = 0;
      let seen = Option.none<number>();

      const pause = Effect.suspend(() => {
        const millis = retryMillis(failures);
        failures += 1;

        return Effect.sleep(`${millis} millis`);
      });

      const follow = (cursor: number) =>
        Subscription.open({
          client: CLIENT,
          cursor: Option.some(String(cursor)),
          name: "happened",
          payload: Event.Event,
          url,
        }).pipe(
          Stream.runForEachWhile((item) =>
            Effect.gen(function* () {
              if (item._tag === "Started") {
                if (item.truncated) {
                  seen = Option.none();
                  listener.onConnection("connecting");

                  return false;
                }

                failures = 0;
                listener.onConnection("live");
              }

              if (item._tag === "Happened") {
                const seq = yield* decodeSeq(item.cursor);
                seen = Option.some(seq);
                listener.onEvent(seq, item.payload);
              }

              return true;
            })
          )
        );

      listener.onConnection("connecting");

      const read = Effect.gen(function* () {
        const viewed = yield* Effect.result(viewWorld(url));

        if (Result.isFailure(viewed)) {
          listener.onConnection("reconnecting");
          yield* logLost("Could not read the world", viewed.failure);
          yield* pause;

          return Option.none<number>();
        }

        const { cursor, entities } = viewed.success;
        listener.onWorld(World.make(entities, 0), cursor);

        return Option.some(cursor);
      });

      while (true) {
        if (Option.isNone(seen)) {
          seen = yield* read;
          continue;
        }

        const followed = yield* Effect.result(follow(seen.value));

        if (Option.isSome(seen)) {
          listener.onConnection("reconnecting");

          if (Result.isFailure(followed)) {
            yield* logLost("Lost the world's history", followed.failure);
          }

          yield* pause;
        }
      }
    });

    Effect.runFork(program.pipe(Effect.provide(FetchHttpClient.layer)));
  };

  return stream;
};
