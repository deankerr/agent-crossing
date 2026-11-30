# @agent-crossing/mcp-events

A small implementation of the MCP Events extension, built on Effect. It knows nothing of Agent Crossing: the server hands it a list of event types, and it answers `events/list` and `events/stream` for them. Its client half calls the same two methods and reads the answers back.

The extension is a beta and very new, and its spec may change. This file records which version we followed and how much of it we built.

## The spec

- SEP-3415: https://modelcontextprotocol.io/seps/3415-events-extension
- Overview: https://modelcontextprotocol.io/extensions/events/overview
- Spec repository: https://github.com/modelcontextprotocol/ext-events
- Spec text: https://raw.githubusercontent.com/modelcontextprotocol/ext-events/main/specification/beta/events/events.mdx

It speaks MCP protocol revision 2026-07-28, the revision the extension is defined for. It was written against the spec text as it stood on 2026-11-28, when its stage was Beta.

## What is implemented

- `events/list`, which lists every event type in one page, with its description, its arguments as `inputSchema` and its payload as `payloadSchema`
- `events/stream` with push delivery: `notifications/events/active` first, then `notifications/events/event` and `notifications/events/heartbeat`, and the result that closes the stream when the event type's stream ends. Every message carries the subscription id in `_meta`, and each is one `data:` line of a server-sent event
- Cursors and `maxAgeMs`, passed to the event type, which decides where to start and whether the start is truncated
- Heartbeats, sent by the event type at the interval it declares, which `notifications/events/active` grants
- The `Mcp-Method` and `Mcp-Name` header checks, answered with HTTP 400 and `HeaderMismatch` (-32020)
- `NotFound` (-32023) for an unknown event type, `InvalidParams` (-32602) for bad params or arguments, and method not found (-32601, with HTTP 404) for any other `events/*` method
- `EXTENSION`, the key a server declares the extension under in its capabilities
- A client for push delivery: `events/list`, and `events/stream` read back from its server-sent events into the items the server's event type gave, which runs in a browser as well as in Bun

## What is not implemented

- Poll delivery (`events/poll`) and webhook delivery (`events/subscribe`, `events/unsubscribe`, and the webhook signing, verification and control envelopes)
- `notifications/events/error` and `notifications/events/terminated`. A stream that fails is logged and closed with the ordinary result
- `notifications/events/list_changed` and the `listChanged` capability
- Pagination of `events/list`: its `cursor` is ignored and no `nextCursor` is sent
- The client's suggested `heartbeatMs`: it is ignored, and the event type's own interval is granted
- `Mcp-Param-{Name}` headers for arguments marked `x-mcp-header`
- The `Forbidden`, `ResourceExhausted`, `Unsupported` and `CallbackEndpointError` errors

We checked this list against the spec text by reading its methods, notifications, parameters and error codes. We read the first 100,000 of its 100,380 characters; the last few hundred were not checked. The requirements about cancellation and concurrent-request caps were not checked against this code.

## Why we wrote it

Effect 4, at the 4.1.5 this workspace pins, has no Events support, and its MCP server offers no way to add a method. So the Worker answers `events/*` itself, before the request reaches Effect's MCP handler, and declares the extension through that handler's `extensions` option.

It was checked by hand against OpenCode 2.4.2, and against Pi with `@sanity-labs/pi-mcp-events` 0.2.0.

## Use

The server builds each event type with `EventType.make` and gives the list to `McpEvents.handler`. It routes a request to the handler when `McpEvents.isFor` accepts it. The handler answers nothing to a body that is not a JSON-RPC request, so the server can pass that body on to its MCP handler.

A client follows an event type with `Subscription.open`, which gives its items as a stream and ends when the server closes it, and lists the event types with `Subscription.list`. Whoever runs either provides the `HttpClient`, such as `FetchHttpClient.layer`.

`pnpm events list` and `pnpm events follow <name> ['<json arguments>'] [cursor]` call a running server from the shell. They are built on `Subscription`, and print the listing and each item as JSON. They read `AGENT_CROSSING_URL` from the environment or the `.env` at the root of the repository.
