# prototype

A throwaway prototype of the core loop of a simulation. It is not the engine and reads nothing from the other packages.

## Run

```sh
pnpm proto              # every scenario, in order
pnpm proto two-waters   # only the scenarios named
```

`scripts/run.ts` runs the scenarios, prints them to the console, and writes each one played to `out/`, which git ignores, replacing the files from the run before: `<name>.txt` is the curated text the console shows, and `<name>.json` is the simulation's own data as it stands (`title`, `start`, `events`, `world`, the `rebuilt` world, and `thrown`, the message of what was thrown or `null`). Each scenario in `scripts/scenarios/` is a title and a plain function that takes a fresh simulation: it builds a world with one of the functions in `scripts/worlds/`, which gives back the ids it created by name, and sends commands as `{ external: "script" }`, the issuer it passes to `send`. `scripts/lib/scenario.ts` plays one and shows its title, the record of events, anything thrown, the replay check, and the world at the end, one line per entity, in the world or not. The replay check rebuilds the world from `simulation.start()` and `simulation.events()` and prints `replay: matches`, or `replay: differs` and each entity that differs, as it is and as rebuilt. `scripts/lib/view.ts` writes each event compactly: a header with the event's id, its command, who issued it and the event it responds to, then one line per change (`apple-1 where: {2,2} → {3,2}`), then one line per check, marked `✓` or `✗`, with each entry a search read beneath it.

## Shape

The record of events is the truth: the world is the built world with every recorded change applied, in order.

- **The simulation** (`src/Simulation.ts`): it holds a world, a first-in, first-out queue of commands, and the record of every event so far; the queue and the record last across calls. `create(prefab, components)` builds the world directly, unrecorded, and gives the entity's id: it copies the prefab's components onto a new entity, then sets `prefab` to the prefab's name and `isInWorld`, then the components given, over the prefab's. `send(request, issuer)` puts a command on the queue, runs the loop until the queue is empty, and gives the command's id. `events()` gives the record, `start()` the world the record starts from (the world as it stood when the first command was sent, or before that the world as it is now), and `world()` the world as it is now. `replay(start, events)`, beside `make`, rebuilds a world from a start and events by applying every change they record, in order
- **The loop**, run by `send`: it takes the next command off the queue and calls the action it names. That gives exactly one event, which joins the record. Then it calls every reaction, in catalog order, once for every entity in the world that has the reaction's component. Then it takes the next command, until the queue is empty
- **Request and Command** (`src/engine/Command.ts`): a request is what a caller or a reaction writes, `{ action, actorId, cell }`, where `action` names an action. A command is the request the simulation holds, with an `id`, an `issuer` and maybe `respondsTo`, given when it joins the queue. The `id` is from a counter counting from 1. `issuer` is `{ reaction, entityId }`, a reaction and the entity it was running for, filled in by the engine for a reaction's `ctx.enqueue`, or `{ external: "script" }`, passed to `send` by an outside caller. `respondsTo` is the id of the event a reaction was running for, and is absent for an outside caller
- **Action** (`src/engine/Action.ts`): a plain synchronous function `(ctx, command)`, called for a command taken from the queue. It returns `{ checks }`: every check it made, in order, up to and including the one that failed, or all of them when the action went through
- **Event** (`src/engine/Event.ts`): `{ id, command, changes, checks }`, built by the engine. `id` is a number from a counter the simulation holds, counting from 1, so ids never repeat. `command` is the command carried out, with its id. Each change is `{ entityId, component, found, became }`: `found` is the value the component had (`null` when not set), and `became` the value it became (`null` when unset). The engine records every `set` and `unset` the action makes as a change. `checks` is exactly what the action returned (see `src/engine/Check.ts`)
- **Reaction** (`src/engine/Reaction.ts`): `Reaction.make(name, component, run)`, where `run` is a plain synchronous function `(ctx, { entityId, event })`. It decides for itself whether the event matters to it, cannot change the world, and speaks only by `enqueue`, of a bare request: the engine fills in the command's `issuer` (the reaction's name and `entityId`) and `respondsTo` (the event's id)
- **ctx** (`src/engine/Context.ts`), the only thing an action or a reaction touches, all by entity id. Both can read, as `Context.Reading`: `read` one component of an entity, as an entry that a check can hold, and `having` a component, for the ids of the entities in the world that have it. A reaction's is `Context.Reacting`: the reads, and `enqueue` a request. An action's is `Context.Acting`: the reads, with `set` and `unset`, and no `enqueue`. So every change is inside an event, and every command that follows one comes from a reaction. Nothing in `ctx` creates an entity: only the simulation's `create` does, unrecorded, for building a world
- **World** (`src/engine/World.ts`): the world's state, `{ entities }`, and every pure function over it. `apply(world, change)` is the one write: a change is `{ entityId, component, became }`, and it sets that component, or unsets it when `became` is `null`, adding the entity when the id is new
- **Entity** (`src/primitives/Entity.ts`): an id and its components. A prefab (`src/primitives/Prefab.ts`) is a template: a name and components, copied onto each entity made from it, and never read again, so `unset` removes a value for good. The entity keeps the prefab's name as a label, in its `prefab` component (`PrefabName`). A new id is the prefab's name and the count of entities the world knows plus one, as none is ever deleted
- **In the world**: no entity is ever deleted. `create` gives each one `isInWorld`, and an entity that leaves the world loses that component and keeps the rest, such as the cell it was at. `read` reads any entity the world knows of, and `at` and `having` skip one that is not in the world
- **Out of the world before its turn**: a command may wait while something else takes its actor out of the world. That is an outcome, not an error: each action checks for it itself, as the actor's `isInWorld`
- An entity id the world has never known throws, as does an unknown action name or prefab: these come from bad input or a bug, from outside the simulation. The throw comes out of `send`, or of `create` for an unknown prefab

## Actions and reactions

- `move` (action): steps the actor one cell north, south, east or west. It checks that the actor is in the world, that its `where` is one step from the command's cell, and that a search of that cell finds nothing with `isObstacle`.
- `sink` (action): takes the actor out of the world, by unsetting its `isInWorld`. It checks that the actor is in the world, that its `where` is the command's cell, that a search of that cell, not counting the actor, finds some `isDeepLiquid`, and that the actor does not have `isCharacter`
- `cook` (action): sets the actor's `isCooked`. It checks that the actor is in the world, that its `where` is the command's cell, that a search of the four cells one step from it finds some `isFire`, that the actor has `isCookable`, and that it does not have `isCooked`
- `DeepLiquid` (reaction, on `isDeepLiquid`): for each `where` change in an event that came to its cell, it enqueues a `sink` of that entity there
- `Fire` (reaction, on `isFire`): for each `where` change in an event that came to a cell one step from it, it enqueues a `cook` of that entity there
- Neither reaction checks anything else: whether the sink or the cook can happen is for the action to say, at its turn

`src/Catalog.ts` lists the actions, the reactions and the prefabs (`character`, `apple`, `apple tree`, `campfire`, `water`). `src/engine/` holds the loop's parts beside `Simulation.ts`: `Action`, `Check`, `Command`, `Context`, `Event`, `Reaction` and `World`. The engine knows nothing of where things are: `src/Space.ts` holds the readings of the `where` component that actions and reactions share, built on the reads of either `ctx` and on events (`at` a cell, a `search` of cells for a component, and the `arrivals` in an event). A search is `{ cells, component, entries, except }`, with a read entry for every entity in the world at those cells, set or not, and the ids of the entities it does not count, whose entries stay in `entries`. `src/engine/Check.ts` holds the checks an action makes and returns: a check is a read or a search, what it required (`set`, `unset`, `equals` a cell or `oneStepFrom` one for a read; `some` or `none` for a search), and whether it `passed`; `found` gives the entries a search counts that are set. The engine knows the `Cell` primitive, which a command carries, but nothing of the `where` component. The one component it does know is `isInWorld`, which `having` skips entities without; `simulation.create` sets it, and the `prefab` label. `src/primitives/` holds `Cell`, `Component` (with the `Component.Component` type that `ctx` takes), `Entity` and `Prefab`, and `src/components/` one file to each component, `PrefabName` among them.

## Known gaps

### Quirks of the simulation

These are a matter of preference, and not faults in the engine.

- A fire that arrives beside something cooks nothing, and a deep liquid that arrives under something sinks nothing: `Fire` and `DeepLiquid` look only at what comes to them. Neither is expected to move

### In the platform

The platform is the interface a script uses, outside the simulation: building a world, sending a command, and reading the record.

- The record starts from the built world: building it leaves no event
- A `simulation.create` after the first command is not in the record, and the replay check will show it
- A command that throws after changing something leaves a change with no event
- After a throw from `send`, the thrown command's changes stay and the rest of the queue stays queued, to be carried out by the next `send`
- `{ external: "script" }` is a stand-in: there is no concept of an outside caller's identity yet
- Command ids and event ids are one to one today, since one command gives one event; whether they become one id waits on whether building a world is ever recorded as events
