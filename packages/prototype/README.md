# prototype

A throwaway prototype of how a change spreads through the world. It is not the engine and reads nothing from the other packages.

It asks one question:

> Can actions, which say what is asked for, causes, which say how the world reacts, and effects, which say what happens, describe every chain of events through one queue of actions, without any piece knowing the pieces after it?

## Run

```sh
pnpm proto
```

It runs `scripts/run.ts`, which builds a small world, runs a scenario of calls against it, and writes each call, with what it performed or why it failed, and the world before and after the scenario, to `out/run.json`. `scripts/view.ts` lays that out for reading.

## Shape

- `src/Simulation.ts` is the only module a script reads. It holds the world, which starts empty, and takes one action at a time: done by an entity, by Luna, by nobody, or as an edit, which sets nothing off. It gives back every action performed, in order, with its events, or a typed error when the input names an unknown action or entity, a target the action does not accept, or data that does not parse
- `src/primitives/` holds what the rest is made of: `Cell`, `Component`, `Entity`, `Prefab`
- `src/engine/` names no action, cause, effect, component or prefab but `Where`
- `src/actions/`, `src/causes/`, `src/effects/`, `src/components/` and `src/prefabs/` hold one file to each, and `src/Catalog.ts` lists them
- An action is what is asked for, by a subject or by nobody, of an entity, a cell or nothing. It holds what its doer needs, such as an axe or being within reach, each with a message. An action with a doer who lacks one is refused with that message, and nothing else happens. An action with no doer needs nothing
- A cause is how the world reacts to an action. It names the one action it reacts to, holds what the entities involved must be as roles, and gives the effects that follow. It never changes the world. `subject` and `target` come from the action, and every other role from the entities in the action's cell: a cause runs once for every way they fit, perhaps never
- An effect is what happens. It asks only that its roles and its data parse. It gives changes to make and may send further actions. Only an effect changes the world
- The queue holds only actions, each numbered in order of arrival and set in a sequence, a step of the world. What an action's effects send goes into the next sequence, followed by every automatic action, `meet`, sent to every cell the action changed. The queue always takes the lowest sequence first, so everything one step sets off is performed before the step after it
- Each action performed gives its events, one for each effect that happened, with the cause that gave it, its changes and the actions it queued. An action that nothing reacted to gives none
