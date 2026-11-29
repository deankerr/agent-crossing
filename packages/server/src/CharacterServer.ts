import * as McpEvents from "@agent-crossing/mcp-events/McpEvents";
import * as Entity from "@agent-crossing/world/Entity";
import * as McpProtocol from "effect/ai/McpProtocol";
import * as EffectMcpServer from "effect/ai/McpServer";
import * as Effect from "effect/Effect";
import * as HttpRouter from "effect/http/HttpRouter";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Schema from "effect/Schema";
import * as Str from "effect/String";

import * as Arrived from "./Arrived.ts";
import { characterInstructions } from "./internal/mcp/character-instructions.ts";
import { CharacterTools } from "./internal/mcp/character-tools.ts";
import { textContent } from "./internal/mcp/tool.ts";
import * as WorldClient from "./WorldClient.ts";

const PREFIX = "/mcp/characters/";

const decodeId = Schema.decodeUnknownOption(Entity.Id);

/** The character a path names, if it is `/mcp/characters/<entity id>`. */
export const characterOf = (pathname: string) =>
  Str.startsWith(PREFIX)(pathname)
    ? Option.some(decodeId(Str.slice(PREFIX.length)(pathname)))
    : Option.none();

const notFound = HttpServerResponse.text("Not found", { status: 404 });

const mcpFor = (character: typeof Entity.Id.Type) =>
  Effect.flatMap(CharacterTools.handlers(character), (handlers) =>
    EffectMcpServer.registerToolkit(CharacterTools.toolkit, {
      content: Record.map(CharacterTools.toolkit.tools, () => textContent),
    }).pipe(Effect.provide(CharacterTools.toolkit.toLayer(handlers)))
  ).pipe(
    Layer.effectDiscard,
    Layer.provide(
      EffectMcpServer.layerHttpRequestScoped({
        extensions: { [McpEvents.EXTENSION]: {} },
        instructions: characterInstructions(character),
        name: "agent-crossing-character",
        path: `${PREFIX}${character}`,
        protocols: [McpProtocol.v2026_07_28],
        version: "0.1.0",
      })
    ),
    HttpRouter.toHttpEffect,
    Effect.flatten,
    Effect.orDie
  );

/**
 * The handler for `/mcp/characters/<entity id>`: one character's MCP server,
 * with the tools `look` and `walk_to` and the event type `arrived`, all for
 * that character, or HTTP 404 when the id names no character. The server is
 * built afresh for each request, for the character the request names. Yield
 * it from the Worker's construction effect.
 */
export const handler = Effect.gen(function* () {
  const world = yield* WorldClient.WorldClient;
  const arrived = yield* Arrived.eventType;

  return (character: typeof Entity.Id.Type) =>
    Effect.gen(function* () {
      const found = yield* world.entity(character);

      if (
        Option.isNone(found) ||
        Entity.components(found.value).character !== true
      ) {
        return notFound;
      }

      const request = yield* HttpServerRequest.HttpServerRequest;

      if (McpEvents.isFor(request)) {
        const answered = yield* McpEvents.handler([arrived(character)])(
          request
        );

        if (Option.isSome(answered)) {
          return answered.value;
        }
      }

      return yield* mcpFor(character).pipe(
        Effect.provideService(WorldClient.WorldClient, world)
      );
    });
});
