# prototype

A throwaway prototype of the theory in `notes/theory/`. It is not the engine, reads nothing from the other packages, and depends on `effect` alone.

It asks one question:

> Do actions, components, prefabs and events, each with one home, describe what happens in the world without the pieces spreading out?

## Run

```sh
pnpm proto
```

It runs `scripts/scenario.ts` and prints the outcome.

## Shape

- `src/` holds the engine's own nouns, which name no action, component or prefab: `Entity`, `Component`, `Prefab`, `Event`, `Action`, `World`
- `src/components/`, `src/prefabs/` and `src/actions/` hold one file to each component, prefab and action
- An action reads the components it cares about and returns an outcome: events in order, or a refusal. It changes nothing
- `World.apply` is the one way a world changes, for the world and for a spectator's copy alike
- So far there is one action, `Shake`, and the script runs it once on a world written by hand
