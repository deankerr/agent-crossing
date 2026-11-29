import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Effect from "effect/Effect";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Option from "effect/Option";

import * as CharacterServer from "./CharacterServer.ts";
import * as EventStream from "./EventStream.ts";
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
    const events = yield* EventStream.handler;
    const character = yield* CharacterServer.handler;

    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest;
        const { pathname } = new URL(request.url, "http://api");

        if (pathname === "/events" && request.method === "OPTIONS") {
          return EventStream.preflight();
        }

        if (pathname === "/events" && request.method === "GET") {
          return events();
        }

        if (pathname === "/mcp") {
          return yield* mcp;
        }

        const named = CharacterServer.characterOf(pathname);

        if (Option.isSome(named)) {
          return yield* Option.match(named.value, {
            onNone: () => Effect.succeed(notFound()),
            onSome: character,
          });
        }

        return notFound();
      }),
    };
  }).pipe(Effect.provide(WorldClient.WorldClient.layer))
) {}
