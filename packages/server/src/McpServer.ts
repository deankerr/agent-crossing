import * as McpEvents from "@agent-crossing/mcp-events/McpEvents";
import * as McpProtocol from "effect/ai/McpProtocol";
import * as EffectMcpServer from "effect/ai/McpServer";
import * as Effect from "effect/Effect";
import * as HttpRouter from "effect/http/HttpRouter";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import * as Happened from "./Happened.ts";
import { CommandTools } from "./internal/mcp/command-tools.ts";
import { INSTRUCTIONS } from "./internal/mcp/instructions.ts";
import { textContent } from "./internal/mcp/tool.ts";
import { ViewTools, WorldTool } from "./internal/mcp/view-tools.ts";

const tools = Layer.effectDiscard(
  Effect.all(
    [
      EffectMcpServer.registerToolkit(ViewTools.toolkit, {
        content: Record.map(ViewTools.toolkit.tools, () => textContent),
      }).pipe(Effect.provide(ViewTools.toolkit.toLayer(ViewTools.handlers))),
      EffectMcpServer.registerToolkit(WorldTool.toolkit).pipe(
        Effect.provide(WorldTool.toolkit.toLayer(WorldTool.handlers))
      ),
      EffectMcpServer.registerToolkit(CommandTools.toolkit).pipe(
        Effect.provide(CommandTools.toolkit.toLayer(CommandTools.handlers))
      ),
    ],
    { discard: true }
  )
);

const mcp = Effect.orDie(
  HttpRouter.toHttpEffect(
    tools.pipe(
      Layer.provide(
        EffectMcpServer.layerHttpRequestScoped({
          extensions: { [McpEvents.EXTENSION]: {} },
          instructions: INSTRUCTIONS,
          name: "agent-crossing",
          path: "/mcp",
          protocols: [McpProtocol.v2026_07_28],
          version: "0.2.0",
        })
      )
    )
  )
);

/**
 * The handler for `/mcp`: every MCP tool, listed in this order: one tool for
 * each view, then `view_world`, then one for each command, each answering in
 * text but for `view_world`, which answers in data, and the commands, which
 * add the sequence numbers of their events as data; and the event type
 * `happened`, the world's whole history. Over MCP revision 2026-07-28, open to anyone who can
 * reach it. Yield it from the Worker's construction effect.
 */
export const handler = Effect.map(
  Effect.all({ answer: mcp, happened: Happened.eventType }),
  ({ answer, happened }) =>
    Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;

      if (McpEvents.isFor(request)) {
        const answered = yield* McpEvents.handler([happened])(request);

        if (Option.isSome(answered)) {
          return answered.value;
        }
      }

      return yield* answer;
    })
);
