import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";

import * as EventHappened from "./event-happened.ts";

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

/** Every message an `events/stream` response carries, the last being the result that closes it. */
export const StreamMessage = Schema.Union([
  notificationOf("notifications/events/active", {
    cursor: Schema.String,
    truncated: Schema.Boolean,
    heartbeatMs: Schema.Int,
  }),
  notificationOf("notifications/events/event", {
    eventId: Schema.String,
    name: Schema.Literal(EventHappened.NAME),
    timestamp: Schema.String,
    data: EventHappened.Payload,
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

const encodeStreamMessage = Schema.encodeEffect(
  Schema.fromJsonString(StreamMessage)
);

/** One message as a server-sent event: a `data:` line and nothing else. */
export const sseData = (message: typeof StreamMessage.Type) =>
  Effect.map(encodeStreamMessage(message), (json) => `data: ${json}\n\n`);
