import * as Arr from "effect/Array";
import * as Effect from "effect/Effect";
import type * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import * as Str from "effect/String";

import type * as EventType from "./EventType.ts";
import * as Wire from "./internal/wire.ts";

/** The key a server declares the Events extension under, in its capabilities' `extensions`. */
export const EXTENSION = "io.modelcontextprotocol/events";

const decodeRequest = Schema.decodeUnknownOption(
  Schema.fromJsonString(Wire.Request)
);

const decodeStreamParams = Schema.decodeUnknownResult(Wire.StreamParams);

/** Whether a request to the MCP endpoint is one of the Events extension's, by its `Mcp-Method` header. */
export const isFor = (request: HttpServerRequest.HttpServerRequest) =>
  request.method === "POST" &&
  Str.startsWith("events/")(request.headers["mcp-method"] ?? "");

const failed = (id: typeof Wire.Id.Type, error: Wire.Failure, status = 200) =>
  HttpServerResponse.jsonUnsafe({ error, id, jsonrpc: "2.0" }, { status });

const streamed = (
  type: EventType.EventType,
  id: typeof Wire.Id.Type,
  items: Stream.Stream<EventType.Item<unknown>, unknown>
) => {
  const sseData = Wire.sseData(type.payload);

  const messages = items.pipe(
    Stream.map(Wire.message(type, id)),
    Stream.catchCause((cause) =>
      Stream.drain(
        Stream.fromEffect(Effect.logWarning("Events stream ended", cause))
      )
    ),
    Stream.concat(Stream.succeed(Wire.closing(id))),
    Stream.mapEffect((each) => Effect.orDie(sseData(each)))
  );

  return HttpServerResponse.stream(Stream.encodeText(messages), {
    contentType: "text/event-stream",
    headers: { "cache-control": "no-cache", "x-accel-buffering": "no" },
  });
};

const stream = (
  types: readonly EventType.EventType[],
  request: HttpServerRequest.HttpServerRequest,
  { id, params }: typeof Wire.Request.Type
) => {
  const decoded = decodeStreamParams(params ?? {});

  if (Result.isFailure(decoded)) {
    return failed(id, {
      code: Wire.INVALID_PARAMS,
      message: `Invalid params: ${decoded.failure.message}`,
    });
  }

  const { arguments: given, cursor, maxAgeMs, name } = decoded.success;

  if (request.headers["mcp-name"] !== name) {
    return failed(
      id,
      {
        code: Wire.HEADER_MISMATCH,
        message: "Mcp-Name header does not match request parameters",
      },
      400
    );
  }

  const type = Arr.findFirst(types, (each) => each.name === name);

  if (Option.isNone(type)) {
    return failed(id, {
      code: Wire.NOT_FOUND,
      data: { kind: "event" },
      message: `No event type called ${name}`,
    });
  }

  const items = type.value.subscribe(given ?? {}, {
    cursor: Option.fromNullishOr(cursor),
    maxAgeMs: Option.fromUndefinedOr(maxAgeMs),
  });

  if (Result.isFailure(items)) {
    return failed(id, {
      code: Wire.INVALID_PARAMS,
      message: `Invalid arguments: ${items.failure.message}`,
    });
  }

  return streamed(type.value, id, items.success);
};

/**
 * The Events extension over MCP, for these event types: `events/list` lists
 * them and `events/stream` pushes each one's events, resuming from a cursor.
 * A body that is not a JSON-RPC request answers nothing, for the MCP handler
 * to answer. Each call of what it gives answers one request that
 * {@link isFor} accepts.
 */
export const handler =
  (types: readonly EventType.EventType[]) =>
  (request: HttpServerRequest.HttpServerRequest) =>
    Effect.gen(function* () {
      const body = yield* Effect.option(request.text);
      const decoded = Option.flatMap(body, decodeRequest);

      if (Option.isNone(decoded)) {
        return Option.none();
      }

      const asked = decoded.value;

      if (request.headers["mcp-method"] !== asked.method) {
        return Option.some(
          failed(
            asked.id,
            {
              code: Wire.HEADER_MISMATCH,
              message: "Mcp-Method header does not match request method",
            },
            400
          )
        );
      }

      if (asked.method === "events/list") {
        return Option.some(
          HttpServerResponse.jsonUnsafe({
            id: asked.id,
            jsonrpc: "2.0",
            result: {
              events: Arr.map(types, Wire.descriptor),
              resultType: "complete",
            },
          })
        );
      }

      if (asked.method === "events/stream") {
        return Option.some(stream(types, request, asked));
      }

      return Option.some(
        failed(
          asked.id,
          {
            code: Wire.METHOD_NOT_FOUND,
            message: `Method not found: ${asked.method}`,
          },
          404
        )
      );
    });
