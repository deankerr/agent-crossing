# prototype

A throwaway prototype of the core loop of a simulation. It is not the engine and reads nothing from the other packages.

## Run

```sh
pnpm proto              # every scenario, in order
pnpm proto two-waters   # only the scenarios named
```

`scripts/run.ts` runs the scenarios and prints them to the console. Each scenario in `scripts/scenarios/` is a title and a plain function that takes a fresh simulation: it builds a world with one of the functions in `scripts/worlds/`, which gives back the ids it created by name, and sends commands as `{ external: "script" }`. `scripts/lib/scenario.ts` plays one and shows its title, the record of events, anything thrown, and the world at the end, one line per entity, in the world or not. `scripts/lib/view.ts` writes each event compactly: a header with the event's id, its command, who issued it and the event it responds to, then one line per involved entry (`where: {2,2} → {3,2}` for a change, `isObstacle: true` for a read), then `debug`.

## Shape

- **The simulation** (`src/Simulation.ts`): it holds a world, a first-in, first-out queue of commands, and the record of every event so far; the queue and the record last across calls. `create(prefab, components)` builds the world directly and gives the entity's id. `send(request)` puts a command on the queue, runs the loop until the queue is empty, and gives the command's id. `events()` gives the record, and `world()` the world as it is now
- **The loop**, run by `send`: it takes the next command off the queue and calls the action it names. That gives exactly one event, which joins the record. Then it calls every system, in catalog order, once for every entity in the world that has the system's component. Then it takes the next command, until the queue is empty
- **Request and Command** (`src/engine/Command.ts`): a request is what a caller or a system writes, `{ actorId, action, cell, issuer, respondsTo? }`, where `action` names an action. A command is the request the simulation holds: the same with an `id`, from a counter counting from 1, given when it joins the queue, whether by `send` or by `ctx.enqueue`. `issuer` is `{ system, entityId }`, a system and the entity it was running for, or `{ external: "script" }` for an outside caller. `respondsTo` is the id of the event the command was issued in response to, and is absent for an outside caller
- **Action** (`src/engine/Action.ts`): a plain synchronous function `(ctx, command)`, called for a command taken from the queue. It returns `{ debug, involved }`, where `involved` holds only the state it read and left alone: what decided what happened
- **Event** (`src/engine/Event.ts`): `{ id, command, involved, debug }`, built by the engine. `id` is a number from a counter the simulation holds, counting from 1, so ids never repeat. `command` is the command carried out, with its id. Each `involved` entry is `{ entityId, component, found, became? }`: `found` is the value the component had (`null` when not set), and `became`, only on a change, the value it became (`null` when unset). The engine records every `set`, `unset` and `create` the action makes as such a change, and puts the action's own entries after them. `debug` is the action's own working, for developers only: a reader can tell what happened without it. An entry from `ctx.read` is a read entry as it stands
- **System** (`src/engine/System.ts`): `System.make(name, component, run)`, where `run` is a plain synchronous function `(ctx, { entityId, event })`. It decides for itself whether the event matters to it, and speaks only by `enqueue`, writing the command's `issuer` (its own name and `entityId`) and `respondsTo` (the event's id) itself
- **ctx** (`src/engine/Context.ts`), the only thing an action or a system touches, the same for both, and all by entity id: `read` one component of an entity, as an entry it can cite; `having` a component, for the ids of the entities in the world that have it; `create`, `set` and `unset`; and `enqueue` a request. `create` is also on the simulation itself, for building a world outside the queue
- **World** (`src/engine/World.ts`): the world's state and every pure function over it, the reads behind `ctx` and the writes, each giving a new world. Only it knows how an entity's components are stored: its own, over its prefab's
- **In the world**: no entity is ever deleted. `create` gives each one `isInWorld`, and an entity that leaves the world loses that component and keeps the rest, such as the cell it was at. `read` reads any entity the world knows of, and `at` and `having` skip one that is not in the world
- **Out of the world before its turn**: a command may wait while something else takes its actor out of the world. That is an outcome, not an error: each action checks for it itself, and cites the actor's `isInWorld`
- An entity id the world has never known throws, as does an unknown action name or prefab: these come from bad input or a bug, from outside the simulation. The throw comes out of `send`

## Actions and systems

- `move` (action): steps the actor one cell north, south, east or west, unless something with `isObstacle` is there. When it is blocked, it cites the actor's `where` and each obstacle's `isObstacle`; when it is not one step, or the actor is nowhere, the actor's `where`. A move that happens cites nothing: the `where` change says it
- `sink` (action): takes the actor out of the world, by unsetting its `isInWorld`, when it is in the command's cell, another entity there has `isDeepLiquid`, and the actor does not have `isCharacter`. It cites the deep liquids, and the actor's `isCharacter` when that stopped it
- `cook` (action): sets the actor's `isCooked` when it is in the command's cell, a fire is one step from that cell, it has `isCookable`, and it is not cooked already. It cites the fires, and the actor's `isCookable` or `isCooked` when that stopped it
- `DeepLiquid` (system, on `isDeepLiquid`): for each `where` change in an event that came to its cell, it enqueues a `sink` of that entity there
- `Fire` (system, on `isFire`): for each `where` change in an event that came to a cell one step from it, it enqueues a `cook` of that entity there
- Neither system checks anything else: whether the sink or the cook can happen is for the action to say, at its turn

`src/Catalog.ts` lists the actions, the systems and the prefabs (`character`, `apple`, `apple tree`, `campfire`, `water`). `src/engine/` holds the loop's parts beside `Simulation.ts`: `Action`, `Command`, `Context`, `Event`, `System` and `World`. The engine knows nothing of where things are: `src/Space.ts` holds the readings of the `where` component that actions and systems share, built on `ctx` and on events (`at` a cell, and the `arrivals` in an event). The one component the engine does know is `isInWorld`, which it sets on `create` and which `having` skips entities without: a quirk accepted for now. `src/primitives/` holds `Cell`, `Component` (with the `Component.Component` type that `ctx` takes), `Entity` and `Prefab`, and `src/components/` one file to each component.

## Known gaps

- A change a system makes directly through `ctx.set` is not recorded anywhere (no system does this yet)
- A fire that arrives beside something cooks nothing: `Fire` looks only at what comes beside it
- Entities created while building the world give no event
- An absence across a cell cites nothing: `no deep liquid there` and `no fire beside` have no entity to hang it on
- A system writes `issuer` and `respondsTo` by hand; `ctx` could fill them in later
- An action that enqueues a command has no issuer shape (no action does this yet)
- Command ids and event ids are one to one today, since one command gives one event; they could become one id
- After a throw from `send`, the thrown command's changes stay and the rest of the queue stays queued, to be carried out by the next `send`
- `{ external: "script" }` is a stand-in: there is no concept of an outside caller's identity yet
