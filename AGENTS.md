# agent-crossing

## Documents

- `VISION.md` Why the project exists, and what it should feel like
- `PRINCIPLES.md` What we care about when we decide how to build
- `GLOSSARY.md` The words to use, and the words to avoid
- `ENGINE.md` How the engine works today, where no one module says it
- `notes/` Design ideas and open questions that are not yet built, and reports of experiments. Record the project owner's ideas there as they come up; `notes/README.md` says how a page is written

Keep them from repeating each other or the code. When a change makes a line in one of them untrue, fix the line in the same change.

## Stack reference

Read the installed packages, which ship their TypeScript source at the version we run. A separate checkout drifts from it.

- **Effect 4**: `node_modules/effect`, with `AGENTS.md` and `ai-docs/` written for agents, and `src/`
- **Alchemy 2**: `node_modules/alchemy/src`, and `node_modules/@alchemy.run/{cloudflare,rivet,docker}/src`. The Docker package is patched: see `patches/`
- **Rivet 3**: `node_modules/.pnpm/node_modules/rivetkit/src`, and the `rivet-actors` skill
- **Alchemy with Rivet**: `https://alchemy.run/rivet/`

## Checks

- **Lint, format and typecheck**: `pnpm check`
- **Fix what can be fixed**: `pnpm fix`
- **Test every package**: `pnpm test`

Turn a lint rule off in `oxlint.config.ts` only when it conflicts with idiomatic Effect or Alchemy code.

## Testing

Keep testing light for now. This is an experimental project in its very early stages and in constant flux: we are still iterating on its foundational elements, and tests would bake in assumptions we have not settled. Don't add tests as a matter of course.

## Stored data

The `persistent` stage is a demo of a production deployment, with no users and no data worth keeping. When a better schema or storage strategy turns up, the default is to take it and drop the existing data: weigh a migration only when the project owner asks for one.

## Run and deploy

The one Alchemy stack is `alchemy.run.ts` at the root, and its commands run from the root.

- **Develop**: `pnpm dev` runs everything on this machine, with Rivet on the local Docker swarm
- **Deploy the persistent world**: `pnpm deploy:persistent`, to Rivet Cloud and Cloudflare; preview with `pnpm plan:persistent`

Each package's script also runs from the root:

- **Call an MCP tool**: `pnpm mcp <tool> '<json>'`; `pnpm mcp tools` lists them, and `AGENT_CROSSING_CHARACTER=<id>` calls that character's endpoint
- **List and follow MCP events**: `pnpm events list`, `pnpm events follow <name>`
- **Generate a landscape in the live world**: `pnpm generate <seed> <width> <height>`
- **Run the Pi agent as a character**: `AGENT_CROSSING_CHARACTER=<id> pnpm pi`; see `packages/pi/AGENTS.md`

### Without a server

`pnpm dev:web` runs the web app alone on plain Vite, on a free port, with a world built in the page: a landscape from the generator (`?world=local`, with `&seed=`, `&width=` and `&height=`; the default without `VITE_WORLD_URL`), or every prefab on grass (`?world=gallery`). A local world is still and has no MCP endpoint, so no agent can act in it.

Read `notes/deploy-skew.md` before a deploy that changes the World object's methods or stored tables. After a node restart or such a deploy, the first call can hang for about 45 seconds while Rivet reschedules the object.

## Module structure

- **Module**: one file named for the one noun it is about, in PascalCase (`World.ts`, `Command.ts`). Import it as a namespace, as Effect's modules are: `import * as Command from "@agent-crossing/world/Command"`. Names inside stay short and read with their noun at the call site (`World.apply`, `Region.cells`), and the module's main shape shares its name (`Cell.Cell`).
- **Public modules**: each package names them one by one in its `package.json` `exports`. Everything else is internal to its package and lives under `internal/`. A new `exports` entry is a design decision, so say why in the commit.
- **Names**: a name read without its module says what it is. A command or an event is a verb and a glossary noun (`PlaceEntities`, `EntityMoved`), and an MCP tool takes its command's name in snake case.
- **Schemas**: export the schema and not a type beside it. A use site writes `typeof Cell.Cell.Type`.
- **Spelling**: US English, in code, UI text and documents.
- **Composition files** (the World object, the MCP tools, the Worker route) wire: decode the input, call one module, map the answer. Rules and wording live in the modules they call. The World object answers in data, never in words: a view is read from it and worded in the Worker.

These are guidelines. An exception is fine when the commit says why.

## Packages

One world, kept in one place and reached over MCP. Each package's `package.json` `exports` lists its public modules.

- `packages/definitions` The vocabulary that definitions are written in: components, models, the palette and the shape of a prefab
- `packages/prefabs` The prefabs, as data: one file to a prefab, by category
- `packages/world` What exists and how it changes, as pure functions: cells, regions, entities, walks, the world, commands, events and refusals
- `packages/views` The world in words, as pure functions from the world or its events to text: each view, the reply to an accepted command, and the whole world as data, for a program that keeps a copy of it
- `packages/generator` A generator: the biomes, the landscape they make, and a script that sends it to the live world over MCP as ordinary commands
- `packages/mcp-events` The MCP Events extension on its own, with nothing of the world in it: `events/list` and `events/stream` over any event types it is given, a client that follows one (`Subscription`), and a script that lists and follows them
- `packages/server` Where the one live world is kept and served: the World Durable Object (`WorldObject`), the MCP tools built from the commands and views (`McpServer`), each character's own MCP server (`CharacterServer`) with its MCP event type (`Arrived`), and the world's own MCP event type, its whole history (`Happened`), routed by a Cloudflare Worker (`Api`)
- `packages/web` The web app, holding the 3D spectator view: an MCP client of the Api like any other, reading the world with `view_world` and following `happened`
- `packages/pi` A Pi agent set up to live in the world, for a developing agent to run and talk to

Imports point one way: `definitions` ← `prefabs` ← `world` ← `views` ← `server`, and `web` never reads `server`: it reaches the world over MCP, with the client in `mcp-events`. `oxlint.config.ts` holds the rule for each package and enforces it. The world package holds no wording, and no text in `views` names an MCP tool.

### Careful and open

- **Move deliberately** in the engine: `world`, and the World object in `server`. Talk a change of shape through with the project owner before making it.
- **Open for parallel work**: `web`, `prefabs` and `generator`. A new prefab, a generator variation or UI work can go ahead on its own, in a worktree if useful.
- `views` sits between: every agent reads its wording, so treat a change to what an agent is shown with care. It runs in the Worker, outside the World object, so changing it never rebuilds the World object.

This line is still being drawn.
