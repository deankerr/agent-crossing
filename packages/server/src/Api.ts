import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Effect from "effect/Effect";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Option from "effect/Option";

import * as CharacterServer from "./CharacterServer.ts";
import * as Cors from "./internal/api/cors.ts";
import * as McpServer from "./McpServer.ts";
import * as WorldClient from "./WorldClient.ts";

/** Where `alchemy dev` serves the Api on this machine. */
export const DEV_PORT = 1337;

const notFound = () => HttpServerResponse.text("Not found", { status: 404 });

export default class Api extends Cloudflare.Worker<Api>()(
  "Api",
  { dev: { port: DEV_PORT, strictPort: true }, main: import.meta.url },
  Effect.gen(function* () {
    const mcp = yield* McpServer.handler;
    const character = yield* CharacterServer.handler;

    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest;
        const { pathname } = new URL(request.url, "http://api");

        const named = CharacterServer.characterOf(pathname);

        if (pathname !== "/mcp" && Option.isNone(named)) {
          return notFound();
        }

        if (request.method === "OPTIONS") {
          return Cors.preflight(request);
        }

        if (pathname === "/mcp") {
          return yield* Cors.open(mcp);
        }

        return yield* Cors.open(
          Option.match(Option.flatten(named), {
            onNone: () => Effect.succeed(notFound()),
            onSome: character,
          })
        );
      }),
    };
  }).pipe(Effect.provide(WorldClient.WorldClient.layer))
) {}
