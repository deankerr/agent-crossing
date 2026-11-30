import { describe, expect, it } from "@effect/vitest";
import * as Arr from "effect/Array";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as HttpClient from "effect/http/HttpClient";
import * as HttpClientRequest from "effect/http/HttpClientRequest";
import * as HttpClientResponse from "effect/http/HttpClientResponse";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import * as Str from "effect/String";

import * as EventType from "../src/EventType.ts";
import * as McpEvents from "../src/McpEvents.ts";
import * as Subscription from "../src/Subscription.ts";

const asked: EventType.From[] = [];

const said = EventType.make({
  arguments: Schema.Struct({ room: Schema.String }),
  description: "Someone said something in a room.",
  heartbeat: Duration.seconds(5),
  name: "something_said",
  payload: Schema.Struct({ room: Schema.String, words: Schema.String }),
  stream: ({ room }, from) => {
    asked.push(from);

    return Stream.make(
      EventType.started({ cursor: "c0", truncated: false }),
      EventType.happened({
        cursor: "c1",
        eventId: "e1",
        payload: { room, words: "hello" },
        timestamp: "2026-11-28T12:00:00.000Z",
      }),
      EventType.heartbeat({ cursor: "c1" })
    );
  },
});

const answer = McpEvents.handler([said]);

const served = HttpClient.make((request) =>
  Effect.gen(function* () {
    const web = yield* Effect.orDie(HttpClientRequest.toWeb(request));
    const answered = yield* answer(HttpServerRequest.fromWeb(web));

    return HttpClientResponse.fromWeb(
      request,
      HttpServerResponse.toWeb(Option.getOrThrow(answered))
    );
  })
);

const JsonText = Schema.fromJsonString(Schema.Unknown);
const encodeJson = Schema.encodeEffect(JsonText);
const decodeJson = Schema.decodeUnknownEffect(JsonText);

const decodeFailure = Schema.decodeUnknownEffect(
  Schema.Struct({
    error: Schema.Struct({ code: Schema.Finite, message: Schema.String }),
  })
);

const request = (body: string, headers: Readonly<Record<string, string>>) =>
  HttpServerRequest.fromWeb(
    new Request("http://test/mcp", { body, headers, method: "POST" })
  );

const rpc = (
  method: string,
  params: Schema.Json,
  headers: Readonly<Record<string, string>>
) =>
  Effect.map(encodeJson({ id: 7, jsonrpc: "2.0", method, params }), (body) =>
    request(body, headers)
  );

const call = (method: string) => rpc(method, {}, { "mcp-method": method });

const stream = (params: {
  readonly name: string;
  readonly arguments?: Schema.Json;
  readonly cursor?: string | null;
  readonly maxAgeMs?: number;
}) =>
  rpc("events/stream", params, {
    "mcp-method": "events/stream",
    "mcp-name": params.name,
  });

const respond = (
  given: Effect.Effect<HttpServerRequest.HttpServerRequest, Schema.SchemaError>
) =>
  Effect.gen(function* () {
    const answered = yield* answer(yield* given);
    const response = HttpServerResponse.toWeb(Option.getOrThrow(answered));
    const text = yield* Effect.promise(() => response.text());

    return { response, text };
  });

const json = (
  given: Effect.Effect<HttpServerRequest.HttpServerRequest, Schema.SchemaError>
) =>
  Effect.gen(function* () {
    const { response, text } = yield* respond(given);

    return { body: yield* decodeJson(text), status: response.status };
  });

const DATA = "data: ";

const ONE_DATA_LINE = /^data: [^\n]+$/u;

const serverSent = (text: string) =>
  Effect.gen(function* () {
    const parts = Str.split("\n\n")(text);
    const events = Arr.dropRight(parts, 1);

    return {
      data: yield* Effect.forEach(events, (event) =>
        decodeJson(Str.slice(DATA.length)(event))
      ),
      last: Arr.last(parts),
      oneDataLineEach: Arr.every(events, (event) => ONE_DATA_LINE.test(event)),
    };
  });

const kitchen = stream({
  arguments: { room: "kitchen" },
  cursor: "c0",
  maxAgeMs: 60_000,
  name: "something_said",
});

const subscription = { "io.modelcontextprotocol/subscriptionId": 7 };

describe("the Events extension", () => {
  it.effect("takes only POSTs whose Mcp-Method is an events/ method", () =>
    Effect.gen(function* () {
      expect(McpEvents.isFor(yield* call("events/list"))).toBeTruthy();
      expect(McpEvents.isFor(yield* call("tools/list"))).toBeFalsy();
    })
  );

  it.effect("lists the event type with its schemas", () =>
    Effect.gen(function* () {
      const { body, status } = yield* json(call("events/list"));
      expect(status).toBe(200);

      expect(body).toMatchObject({
        id: 7,
        jsonrpc: "2.0",
        result: {
          events: [
            {
              delivery: ["push"],
              description: "Someone said something in a room.",
              inputSchema: {
                properties: { room: { type: "string" } },
                required: ["room"],
                type: "object",
              },
              name: "something_said",
              payloadSchema: {
                properties: { words: { type: "string" } },
                type: "object",
              },
            },
          ],
          resultType: "complete",
        },
      });
    })
  );

  it.effect("streams server-sent events, each one data line", () =>
    Effect.gen(function* () {
      const { response, text } = yield* respond(kitchen);
      const sent = yield* serverSent(text);

      expect(response.headers.get("content-type")).toBe("text/event-stream");
      expect(response.headers.get("cache-control")).toBe("no-cache");
      expect(sent.last).toStrictEqual(Option.some(""));
      expect(sent.oneDataLineEach).toBeTruthy();
    })
  );

  it.effect(
    "streams active, the events, heartbeats and the closing result, each with the subscription id",
    () =>
      Effect.gen(function* () {
        const { text } = yield* respond(kitchen);
        const sent = yield* serverSent(text);

        expect(sent.data).toStrictEqual([
          {
            jsonrpc: "2.0",
            method: "notifications/events/active",
            params: {
              _meta: subscription,
              cursor: "c0",
              heartbeatMs: 5000,
              truncated: false,
            },
          },
          {
            jsonrpc: "2.0",
            method: "notifications/events/event",
            params: {
              _meta: subscription,
              cursor: "c1",
              data: { room: "kitchen", words: "hello" },
              eventId: "e1",
              name: "something_said",
              timestamp: "2026-11-28T12:00:00.000Z",
            },
          },
          {
            jsonrpc: "2.0",
            method: "notifications/events/heartbeat",
            params: { _meta: subscription, cursor: "c1" },
          },
          {
            id: 7,
            jsonrpc: "2.0",
            result: { _meta: subscription, resultType: "complete" },
          },
        ]);
      })
  );

  it.effect("gives the event type the cursor and maxAgeMs asked for", () =>
    Effect.gen(function* () {
      yield* respond(kitchen);

      expect(Arr.last(asked)).toStrictEqual(
        Option.some({
          cursor: Option.some("c0"),
          maxAgeMs: Option.some(60_000),
        })
      );

      yield* respond(
        stream({
          arguments: { room: "kitchen" },
          cursor: null,
          name: "something_said",
        })
      );

      expect(Arr.last(asked)).toStrictEqual(
        Option.some({ cursor: Option.none(), maxAgeMs: Option.none() })
      );
    })
  );

  it.effect("answers 400 when the Mcp-Method header disagrees", () =>
    Effect.gen(function* () {
      const { body, status } = yield* json(
        rpc("events/list", {}, { "mcp-method": "events/stream" })
      );

      expect(status).toBe(400);
      expect(body).toMatchObject({ error: { code: -32_020 }, id: 7 });
    })
  );

  it.effect("answers 400 when the Mcp-Name header disagrees", () =>
    Effect.gen(function* () {
      const { body, status } = yield* json(
        rpc(
          "events/stream",
          { arguments: { room: "kitchen" }, name: "something_said" },
          { "mcp-method": "events/stream", "mcp-name": "something_else" }
        )
      );

      expect(status).toBe(400);
      expect(body).toMatchObject({ error: { code: -32_020 }, id: 7 });
    })
  );

  it.effect("answers not found for an unknown event type", () =>
    Effect.gen(function* () {
      const { body, status } = yield* json(stream({ name: "nothing" }));
      expect(status).toBe(200);

      expect(body).toStrictEqual({
        error: {
          code: -32_023,
          data: { kind: "event" },
          message: "No event type called nothing",
        },
        id: 7,
        jsonrpc: "2.0",
      });
    })
  );

  it.effect("answers invalid params for arguments the type does not take", () =>
    Effect.gen(function* () {
      const { body, status } = yield* json(
        stream({ arguments: { room: 3 }, name: "something_said" })
      );

      const { error } = yield* decodeFailure(body);
      expect(status).toBe(200);
      expect(error.code).toBe(-32_602);
      expect(Str.startsWith("Invalid arguments: ")(error.message)).toBeTruthy();
    })
  );

  it.effect("answers invalid params for a malformed stream request", () =>
    Effect.gen(function* () {
      const { body } = yield* json(
        stream({ maxAgeMs: -1, name: "something_said" })
      );

      const { error } = yield* decodeFailure(body);
      expect(error.code).toBe(-32_602);
      expect(Str.startsWith("Invalid params: ")(error.message)).toBeTruthy();
    })
  );

  it.effect("answers method not found for an unknown events/ method", () =>
    Effect.gen(function* () {
      const { body, status } = yield* json(call("events/poll"));
      expect(status).toBe(404);
      expect(body).toMatchObject({ error: { code: -32_601 }, id: 7 });
    })
  );

  it.effect("answers nothing to a body that is not a JSON-RPC request", () =>
    Effect.gen(function* () {
      const body = yield* encodeJson({ hello: "there" });

      const answered = yield* answer(
        request(body, { "mcp-method": "events/list" })
      );

      expect(Option.isNone(answered)).toBeTruthy();
    })
  );

  it.effect("gives a subscriber back the items the event type streamed", () =>
    Effect.gen(function* () {
      const items = yield* Stream.runCollect(
        Subscription.open({
          arguments: { room: "kitchen" },
          client: { name: "test", version: "0" },
          cursor: Option.none(),
          name: "something_said",
          payload: said.payload,
          url: "http://test/mcp",
        })
      ).pipe(Effect.provideService(HttpClient.HttpClient, served));

      expect(items).toStrictEqual([
        EventType.started({ cursor: "c0", truncated: false }),
        EventType.happened({
          cursor: "c1",
          eventId: "e1",
          payload: { room: "kitchen", words: "hello" },
          timestamp: "2026-11-28T12:00:00.000Z",
        }),
        EventType.heartbeat({ cursor: "c1" }),
      ]);
    })
  );
});
