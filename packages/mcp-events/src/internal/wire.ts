import * as Tool from "effect/ai/Tool";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Match from "effect/Match";
import * as Schema from "effect/Schema";

import type * as EventType from "../EventType.ts";

/** The MCP protocol revision the extension is defined for. */
export const PROTOCOL_VERSION = "2026-07-28";

/** The key a server declares the Events extension under, in its capabilities' `extensions`. */
export const EXTENSION = "io.modelcontextprotocol/events";

/** What starts the one line of each server-sent event that carries a message. */
export const DATA = "data: ";

/** A JSON-RPC request id. */
export const Id = Schema.Union([Schema.String, Schema.Int]);

/** A JSON-RPC request, as an `events/*` request arrives in a POST body. */
export const Request = Schema.Struct({
  jsonrpc: Schema.Literal("2.0"),
  id: Id,
  method: Schema.String,
  params: Schema.optionalKey(Schema.Record(Schema.String, Schema.Json)),
});

/** The params of `events/stream` that push delivery reads. */
export const StreamParams = Schema.Struct({
  name: Schema.String,
  arguments: Schema.optionalKey(Schema.Json),
  cursor: Schema.optionalKey(Schema.NullOr(Schema.String)),
  maxAgeMs: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))
  ),
});

export const METHOD_NOT_FOUND = -32_601;
export const INVALID_PARAMS = -32_602;
export const HEADER_MISMATCH = -32_020;
export const NOT_FOUND = -32_023;

/** A JSON-RPC error. */
export interface Failure {
  readonly code: number;
  readonly message: string;
  readonly data?: { readonly kind: "event" };
}

/** A JSON-RPC response that carries an error, read only for its message. */
export const FailureResponse = Schema.Struct({
  jsonrpc: Schema.Literal("2.0"),
  error: Schema.Struct({ code: Schema.Int, message: Schema.String }),
});

/** The result of `events/list`, as a client reads it. */
export const ListResponse = Schema.Struct({
  jsonrpc: Schema.Literal("2.0"),
  result: Schema.Struct({
    events: Schema.Array(
      Schema.Struct({
        name: Schema.String,
        description: Schema.String,
        inputSchema: Schema.Json,
        payloadSchema: Schema.Json,
      })
    ),
  }),
});

const SubscriptionMeta = Schema.Struct({
  "io.modelcontextprotocol/subscriptionId": Id,
});

/** The `_meta` that ties a message to the `events/stream` request `id`. */
export const meta = (id: typeof Id.Type) =>
  ({
    "io.modelcontextprotocol/subscriptionId": id,
  }) satisfies typeof SubscriptionMeta.Type;

const notificationOf = <
  const Method extends string,
  Fields extends Schema.Struct.Fields,
>(
  method: Method,
  fields: Fields
) =>
  Schema.Struct({
    jsonrpc: Schema.Literal("2.0"),
    method: Schema.Literal(method),
    params: Schema.Struct({ ...fields, _meta: SubscriptionMeta }),
  });

/** Every message an `events/stream` response carries for an event type with this payload, the last being the result that closes it. */
export const StreamMessage = <P>(payload: Schema.Codec<P, unknown>) =>
  Schema.Union([
    notificationOf("notifications/events/active", {
      cursor: Schema.String,
      truncated: Schema.Boolean,
      heartbeatMs: Schema.Int,
    }),
    notificationOf("notifications/events/event", {
      eventId: Schema.String,
      name: Schema.String,
      timestamp: Schema.String,
      data: payload,
      cursor: Schema.String,
    }),
    notificationOf("notifications/events/heartbeat", { cursor: Schema.String }),
    Schema.Struct({
      jsonrpc: Schema.Literal("2.0"),
      id: Id,
      result: Schema.Struct({
        resultType: Schema.Literal("complete"),
        _meta: SubscriptionMeta,
      }),
    }),
  ]);

/** Each message of an `events/stream` response as a server-sent event: a `data:` line and nothing else. */
export const sseData = (payload: Schema.Codec<unknown, unknown>) => {
  const encode = Schema.encodeEffect(
    Schema.fromJsonString(StreamMessage(payload))
  );

  return (message: Message) =>
    Effect.map(encode(message), (json) => `${DATA}${json}\n\n`);
};

type Message = ReturnType<typeof StreamMessage>["Type"];

/** How an event type is listed by `events/list`. */
export const descriptor = (type: EventType.EventType) => ({
  delivery: ["push"],
  description: type.description,
  inputSchema: Tool.getJsonSchemaFromSchema(type.arguments),
  name: type.name,
  payloadSchema: Tool.getJsonSchemaFromSchema(type.payload),
});

/** The message that carries one item of the `events/stream` request `id`. */
export const message = (type: EventType.EventType, id: typeof Id.Type) => {
  const _meta = meta(id);

  return (item: EventType.Item<unknown>) =>
    Match.valueTags(item, {
      Happened: ({ cursor, eventId, payload, timestamp }) =>
        ({
          jsonrpc: "2.0",
          method: "notifications/events/event",
          params: {
            _meta,
            cursor,
            data: payload,
            eventId,
            name: type.name,
            timestamp,
          },
        }) satisfies Message,
      Heartbeat: ({ cursor }) =>
        ({
          jsonrpc: "2.0",
          method: "notifications/events/heartbeat",
          params: { _meta, cursor },
        }) satisfies Message,
      Started: ({ cursor, truncated }) =>
        ({
          jsonrpc: "2.0",
          method: "notifications/events/active",
          params: {
            _meta,
            cursor,
            heartbeatMs: Duration.toMillis(type.heartbeat),
            truncated,
          },
        }) satisfies Message,
    });
};

/** The result that closes the `events/stream` request `id`. */
export const closing = (id: typeof Id.Type) =>
  ({
    id,
    jsonrpc: "2.0",
    result: { _meta: meta(id), resultType: "complete" },
  }) satisfies Message;
