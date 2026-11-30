import * as Effect from "effect/Effect";
import * as Headers from "effect/http/Headers";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";

/** The answer to a browser's preflight request, allowing any origin and the headers it asks for. */
export const preflight = (request: HttpServerRequest.HttpServerRequest) =>
  HttpServerResponse.empty({
    headers: {
      "access-control-allow-headers":
        request.headers["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-origin": "*",
    },
    status: 204,
  });

/**
 * A handler opened to a page on any origin: its response is readable with
 * all its headers, and the handler never learns the origin.
 */
export const open = <E, R>(
  handler: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>
) =>
  handler.pipe(
    // WARNING: Effect's MCP server answers 403 to any origin it was not given by name, so the origin is withheld from it.
    Effect.updateService(HttpServerRequest.HttpServerRequest, (request) =>
      request.modify({ headers: Headers.remove(request.headers, "origin") })
    ),
    Effect.map((response) =>
      HttpServerResponse.setHeaders(response, {
        "access-control-allow-origin": "*",
        "access-control-expose-headers": "*",
      })
    )
  );
