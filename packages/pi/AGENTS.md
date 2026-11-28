# pi

A Pi agent set up to live in the world, which a developing agent can run and talk to.

## Running it

Start the world first (`pnpm dev` at the root): Pi connects once at startup and does not retry.

Always go through the script, `pnpm --filter @agent-crossing/pi pi`. Flags after it are passed to Pi, and a later flag overrides the script's. The bare `pi` binary, even for `--help`, writes empty `auth.json` and `models-store.json` into `~/.pi/agent`; delete those two if it happens.

The script's model is cheap and runs on the owner's subscription, and the owner is fine with a developing agent using it. `agent/auth.json` holds the owner's sign-in tokens, so never print it.

## Talking to it over RPC

With `--mode rpc` Pi reads one JSON command per line on stdin and writes JSON records to stdout. It lives as long as stdin stays open, so hold a pipe open and write to it from later shell calls:

```bash
mkfifo $S/in
(exec 3<>$S/in; pnpm --filter @agent-crossing/pi pi --mode rpc --session-id demo-1 <&3 >$S/out 2>$S/err) &
echo '{"id":"p1","type":"prompt","message":"Look around."}' > $S/in
```

- A `response` record only says the prompt was accepted. The turn is over at `agent_settled`.
- What was said and done is in the `message_end` records: `assistant` messages hold text and tool calls, `toolResult` messages hold the world's answers, and `custom` messages are events arriving from the world.
- A prompt sent while Pi is working is refused unless it carries `"streamingBehavior": "steer"` or `"followUp"`.
- `{"type":"get_session_stats"}` gives token use.
- A fixed `--session-id` keeps the conversation and the event cursor across restarts. Use a new id for a fresh agent.
- Stop it with `pkill -x pi`.

The full protocol is in `node_modules/@earendil-works/pi-coding-agent/docs/rpc.md` and `rpc-commands.md`.

## Without a model

Pi can run on a scripted stand-in with no login: an extension that registers `fauxProvider()` from `@earendil-works/pi-ai`, loaded with `-e <file> --provider <name> --model <id>`. Take tool names from `pi.getAllTools()`, since the response factory's context holds none. This worked on 2026-11-28 to follow an event through to a tool call. The file is not kept here.
