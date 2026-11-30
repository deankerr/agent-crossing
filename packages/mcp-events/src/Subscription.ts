import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as HttpClient from "effect/http/HttpClient";
import * as HttpClientRequest from "effect/http/HttpClientRequest";
import type * as HttpClientResponse from "effect/http/HttpClientResponse";
import * as Match from "effect/Match";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import * as Str from "effect/String";

import * as EventType from "./EventType.ts";
import * as Wire from "./internal/wire.ts";

/** A call to the Events extension failed, and `message` says how in a sentence. */
export class SubscriptionError extends Data.TaggedError("SubscriptionError")<{
  readonly message: string;
}> {}

/** The client a request names in its `_meta`. */
export interface Client {
  readonly name: string;
  readonly version: string;
}

const failed = (message: string) => new SubscriptionError({ message });

const post = (
  url: string | URL,
  client: Client,
  method: string,
  params: Partial<typeof Wire.StreamParams.Type>
) =>
  HttpClientRequest.post(url).pipe(
    HttpClientRequest.setHeaders({
      accept: "application/json, text/event-stream",
      "mcp-method": method,
      "mcp-protocol-version": Wire.PROTOCOL_VERSION,
    }),
    HttpClientRequest.bodyJsonUnsafe({
      id: 1,
      jsonrpc: "2.0",
      method,
      params: {
        ...params,
        _meta: {
          "io.modelcontextprotocol/clientCapabilities": {
            extensions: { [Wire.EXTENSION]: {} },
          },
          "io.modelcontextprotocol/clientInfo": client,
          "io.modelcontextprotocol/protocolVersion": Wire.PROTOCOL_VERSION,
        },
      },
    })
  );

const send = (request: HttpClientRequest.HttpClientRequest) =>
  Effect.gen(function* () {
    const http = yield* HttpClient.HttpClient;

    return yield* http.execute(request);
  }).pipe(
    Effect.mapError((issue) =>
      failed(`The call to ${request.url} failed: ${issue.message}.`)
    )
  );

const isOk = (response: HttpClientResponse.HttpClientResponse) =>
  response.status >= 200 && response.status < 300;

const decodeFailure = Schema.decodeUnknownOption(
  Schema.fromJsonString(Wire.FailureResponse)
);

const refused = (
  method: string,
  response: HttpClientResponse.HttpClientResponse,
  text: string
) =>
  Effect.fail(
    Option.match(decodeFailure(text), {
      onNone: () =>
        failed(
          `The server answered ${method} with status ${response.status} and nothing a client can read.`
        ),
      onSome: ({ error }) =>
        failed(
          `The server refused ${method} with status ${response.status} and error ${error.code}: ${error.message}`
        ),
    })
  );

const textOf = (response: HttpClientResponse.HttpClientResponse) =>
  Effect.orElseSucceed(response.text, () => "");

const decodeList = Schema.decodeUnknownOption(
  Schema.fromJsonString(Wire.ListResponse)
);

/** The event types the MCP server at `url` lists, by `events/list`. */
export const list = (options: {
  readonly url: string | URL;
  readonly client: Client;
}) =>
  Effect.gen(function* () {
    const response = yield* send(
      post(options.url, options.client, "events/list", {})
    );

    const text = yield* textOf(response);
    const listed = isOk(response) ? decodeList(text) : Option.none();

    return Option.isSome(listed)
      ? listed.value.result.events
      : yield* refused("events/list", response, text);
  });

const item = <P>(message: ReturnType<typeof Wire.StreamMessage<P>>["Type"]) =>
  "result" in message
    ? Result.fail(message)
    : Result.succeed<EventType.Item<P>>(
        Match.value(message).pipe(
          Match.discriminatorsExhaustive("method")({
            "notifications/events/active": ({ params }) =>
              EventType.started({
                cursor: params.cursor,
                truncated: params.truncated,
              }),
            "notifications/events/event": ({ params }) =>
              EventType.happened({
                cursor: params.cursor,
                eventId: params.eventId,
                payload: params.data,
                timestamp: params.timestamp,
              }),
            "notifications/events/heartbeat": ({ params }) =>
              EventType.heartbeat({ cursor: params.cursor }),
          })
        )
      );

const isEventStream = (response: HttpClientResponse.HttpClientResponse) =>
  isOk(response) &&
  Str.startsWith("text/event-stream")(response.headers["content-type"] ?? "");

/**
 * The items of the event type `name` at the MCP server at `url`, by
 * `events/stream` with push delivery: from after `cursor`, or from now. It
 * ends when the server closes the stream, and fails when the server refuses
 * it or sends a message that does not decode with `payload`.
 */
export const open = <P>(options: {
  readonly url: string | URL;
  readonly name: string;
  readonly arguments?: Schema.JsonObject;
  readonly cursor: Option.Option<string>;
  readonly payload: Schema.Codec<P, unknown>;
  readonly client: Client;
}) => {
  const decode = Schema.decodeUnknownEffect(
    Schema.fromJsonString(Wire.StreamMessage(options.payload))
  );

  const request = HttpClientRequest.setHeader(
    post(options.url, options.client, "events/stream", {
      arguments: options.arguments ?? {},
      cursor: Option.getOrNull(options.cursor),
      name: options.name,
    }),
    "mcp-name",
    options.name
  );

  const accepted = Effect.flatMap(send(request), (response) =>
    isEventStream(response)
      ? Effect.succeed(
          Stream.mapError(response.stream, (issue) =>
            failed(`The event stream broke off: ${issue.message}.`)
          )
        )
      : Effect.flatMap(textOf(response), (text) =>
          refused("events/stream", response, text)
        )
  );

  return Stream.unwrap(accepted).pipe(
    Stream.decodeText,
    Stream.splitLines,
    Stream.filter(Str.startsWith(Wire.DATA)),
    Stream.mapEffect((line) =>
      Effect.mapError(decode(Str.slice(Wire.DATA.length)(line)), (issue) =>
        failed(`A message of the event stream did not decode: ${issue.message}`)
      )
    ),
    Stream.takeWhileFilter(item<P>)
  );
};
