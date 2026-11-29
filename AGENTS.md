# agent-crossing

@VISION.md

@PRINCIPLES.md

@GLOSSARY.md

## Stack Reference

### Repos

- `~/repos/effect` Effect 4
- `~/repos/alchemy` Alchemy 2
- `~/repos/rivet` Rivet 3
- `~/repos/rat-stack` Idiomatic Effect, Alchemy, software design patterns

### Guides

- `https://alchemy.run/rivet/` Alchemy & Rivet

## Checks

- **Lint, format and typecheck**: `pnpm check`
- **Fix what can be fixed**: `pnpm fix`
- **Test every package**: `pnpm test`

Turn a lint rule off in `oxlint.config.ts` only when it conflicts with idiomatic Effect or Alchemy code.

## Testing

Keep testing light for now. This is an experimental project in its very early stages and in constant flux: we are still iterating on its foundational elements, and tests would bake in assumptions we have not settled. Don't add tests as a matter of course.

## Stored data

Our data structures are in flux, and it is too early to preserve what is stored. The `persistent` stage is a demo of a production deployment, with no users and no data worth keeping. When a better schema or storage strategy turns up, the default is to take it and drop the existing data: weigh a migration only when the project owner asks for one. The project is experimental, and early decisions made without experience do not limit later ideas.

## Run and deploy

The one Alchemy stack is `alchemy.run.ts` at the root, and its commands run from the root.

- **Develop**: `pnpm dev` runs everything on this machine, with Rivet on the local Docker swarm
- **Deploy the persistent world**: `pnpm exec alchemy deploy --stage persistent`, to Rivet Cloud and Cloudflare; preview with `pnpm exec alchemy plan --stage persistent`

### Without a server

`pnpm --filter @agent-crossing/web dev` runs the web app alone on plain Vite, on a free port, with a world built in the page: a landscape from the generator (`?world=local`, with `&seed=`, `&width=` and `&height=`; the default without `VITE_WORLD_URL`), or every prefab on grass (`?world=gallery`). A local world is still and has no MCP endpoint, so no agent can act in it.

Read `notes/deploy-skew.md` before a deploy that changes the World object's methods or stored tables. After a node restart or such a deploy, the first call can hang for about 45 seconds while Rivet reschedules the object.

## Module structure

- **Module**: one file named for the one noun it is about, in PascalCase (`World.ts`, `Command.ts`). Import it as a namespace, as Effect's modules are: `import * as Command from "@agent-crossing/world/Command"`. Names inside stay short and read with their noun at the call site (`World.apply`, `Region.cells`), and the module's main shape shares its name (`Cell.Cell`).
- **Public modules**: each package names them one by one in its `package.json` `exports`. Everything else is internal to its package and lives under `internal/`. A new `exports` entry is a design decision, so say why in the commit.
- **Names**: a name read without its module says what it is. A command or an event is a verb and a glossary noun (`PlaceEntities`, `EntityMoved`), and an MCP tool takes its command's name in snake case.
- **Composition files** (the World object, the MCP tools, the Worker route) wire: decode the input, call one module, map the answer. Rules and wording live in the modules they call.

These are guidelines. An exception is fine when the commit says why.

## Packages

One world, kept in one place and reached over MCP. Each package's `package.json` `exports` lists its public modules.

- `packages/definitions` The vocabulary that definitions are written in: components, models, the palette and the shape of a prefab
- `packages/prefabs` The prefabs, as data: one file to a prefab, by category
- `packages/world` What exists and how it changes, as pure functions: cells, regions, entities, walks, the world, commands, events and refusals
- `packages/views` The world in words, as pure functions from the world or its events to text: each view, the reply to an accepted command, and the frames of the world's event stream
- `packages/generator` A generator: the biomes, the landscape they make, and a script that sends it to the live world over MCP as ordinary commands
- `packages/mcp-events` The MCP Events extension on its own, with nothing of the world in it: `events/list` and `events/stream` over any event types it is given, and a script that lists and follows them
- `packages/server` Where the one live world is kept and served: the World Durable Object (`WorldObject`), the MCP tools built from the commands and views (`McpServer`), each character's own MCP server (`CharacterServer`) with its MCP event type (`Arrived`), and the event stream (`EventStream`), routed by a Cloudflare Worker (`Api`)
- `packages/web` The web app, holding the 3D spectator view
- `packages/pi` A Pi agent set up to live in the world, for a developing agent to run and talk to

Imports point one way: `definitions` ← `prefabs` ← `world` ← `views` ← `server`. `web` reads `world`, `views`, `prefabs` and the generator's `Landscape`, and never `server`. `generator` reads `definitions`, `prefabs` and `world`, and reaches the live world only over MCP. `server` reads `mcp-events`, which reads none of our packages. The world package holds no wording, and no text in `views` names an MCP tool.
