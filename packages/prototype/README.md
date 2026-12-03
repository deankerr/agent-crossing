# prototype

A throwaway prototype of how a change spreads through the world. It is not the engine and reads nothing from the other packages.

It asks one question:

> Can one action from outside, and checks the world runs for itself wherever a cell has changed, describe a chain of events without any piece knowing the pieces after it?

## Run

```sh
pnpm proto
```

It runs `scripts/run.ts`, which makes a simulation, has Luna chop the apple tree once, and writes what happened to `out/chop.json`.

## Shape

- `src/Simulation.ts` is the only module a script reads. It holds the world, which starts with Luna, an apple tree with one hit point left, and water
- `src/primitives/` holds what the rest is made of: `Cell`, `Component`, `Entity`, `Prefab`
- `src/engine/` names no action, check, component or prefab but `Where`
- `src/components/`, `src/prefabs/`, `src/actions/` and `src/checks/` hold one file to each, and `src/Catalog.ts` lists them
- An action is asked for from outside. A check is run by the world at every cell an event touched. Both are given the entities that play their roles, already read as the components the roles ask for, and both say what happened without changing anything
- An event is its changes, which any view can show alone, and a verb that says what sort of thing happened
- `Settle` applies an event, runs the checks, and settles what they say happened, each event with all that follows from it before the next. It keeps a receipt for every check it ran, those that found nothing included
