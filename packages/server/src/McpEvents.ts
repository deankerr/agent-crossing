import * as Clock from "effect/Clock";
import * as Effect from "effect/Effect";
import type * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import * as Str from "effect/String";

import * as Delivery from "./internal/mcp-events/delivery.ts";
import * as EventHappened from "./internal/mcp-events/event-happened.ts";
import * as Wire from "./internal/mcp-events/wire.ts";
import * as WorldClient from "./WorldClient.ts";

const decodeRequest = Schema.decodeUnknownOption(
  Schema.fromJsonString(Wire.Request)
);

const decodeStreamParams = Schema.decodeUnknownResult(Wire.StreamParams);
const decodeArguments = Schema.decodeUnknownResult(EventHappened.Arguments);

/** Whether a request to `/mcp` is one of the Events extension's, by its `Mcp-Method` header. */
export const isFor = (request: HttpServerRequest.HttpServerRequest) =>
  request.method === "POST" &&
  Str.startsWith("events/")(request.headers["mcp-method"] ?? "");

const failed = (id: typeof Wire.Id.Type, error: Wire.Failure, status = 200) =>
  HttpServerResponse.jsonUnsafe({ error, id, jsonrpc: "2.0" }, { status });

const streamed = (
  world: WorldClient.WorldClient["Service"],
  id: typeof Wire.Id.Type,
  asked: typeof EventHappened.Arguments.Type,
  from: Omit<typeof Wire.StreamParams.Type, "name" | "arguments">
) =>
  Effect.gen(function* () {
    const now = yield* Clock.currentTimeMillis;
    const given = Option.fromNullishOr(from.cursor);
    const after = Option.flatMap(given, EventHappened.position);

    const floor = Option.flatMap(after, () =>
      Option.map(Option.fromUndefinedOr(from.maxAgeMs), (age) => now - age)
    );

    const messages = world.resume({ after, floor }).pipe(
      Stream.mapAccum(
        () => 0,
        Delivery.step({
          asked,
          gap: Option.isSome(given) && Option.isNone(after),
          id,
        })
      ),
      Stream.catchCause((cause) =>
        Stream.drain(
          Stream.fromEffect(Effect.logWarning("Events stream ended", cause))
        )
      ),
      Stream.concat(Stream.succeed(Delivery.closing(id))),
      Stream.mapEffect((message) => Effect.orDie(Wire.sseData(message)))
    );

    return HttpServerResponse.stream(Stream.encodeText(messages), {
      contentType: "text/event-stream",
      headers: { "cache-control": "no-cache", "x-accel-buffering": "no" },
    });
  });

const stream = (
  world: WorldClient.WorldClient["Service"],
  request: HttpServerRequest.HttpServerRequest,
  { id, params }: typeof Wire.Request.Type
) =>
  Effect.gen(function* () {
    const decoded = decodeStreamParams(params ?? {});

    if (Result.isFailure(decoded)) {
      return failed(id, {
        code: Wire.INVALID_PARAMS,
        message: `Invalid params: ${decoded.failure.message}`,
      });
    }

    const { arguments: given, name, ...from } = decoded.success;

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

    if (name !== EventHappened.NAME) {
      return failed(id, {
        code: Wire.NOT_FOUND,
        data: { kind: "event" },
        message: `No event type called ${name}`,
      });
    }

    const asked = decodeArguments(given ?? {});

    if (Result.isFailure(asked)) {
      return failed(id, {
        code: Wire.INVALID_PARAMS,
        message: `Invalid arguments: ${asked.failure.message}`,
      });
    }

    return yield* streamed(world, id, asked.success, from);
  });

/**
 * The Events extension over MCP: `events/list` lists the one event type and
 * `events/stream` pushes every event that happens in the world, resuming from
 * a cursor. A body that is not a JSON-RPC request answers nothing, for the
 * MCP handler to answer. Yield it from the Worker's construction effect; each
 * call of what it gives answers one request that {@link isFor} accepts.
 */
export const handler = Effect.map(
  WorldClient.WorldClient,
  (world) => (request: HttpServerRequest.HttpServerRequest) =>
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
              events: [EventHappened.descriptor],
              resultType: "complete",
            },
          })
        );
      }

      if (asked.method === "events/stream") {
        return Option.some(yield* stream(world, request, asked));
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
    })
);
