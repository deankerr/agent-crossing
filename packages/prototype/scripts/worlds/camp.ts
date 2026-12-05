import type * as Simulation from "../../src/Simulation.ts";

/**
 * A campfire with water to its north, and what comes beside it:
 *
 *   y=1   . . ~ s        F campfire, ~ water, s apple to sink
 *   y=2   P . F .        P Fred
 *   y=3   . . . .
 *   y=4   . . a .        a apple to cook
 */
export const build = (simulation: ReturnType<typeof Simulation.make>) => ({
  campfire: simulation.create("campfire", { where: { x: 2, y: 2 } }),
  fred: simulation.create("character", { name: "Fred", where: { x: 0, y: 2 } }),
  raw: simulation.create("apple", { where: { x: 2, y: 4 } }),
  sinking: simulation.create("apple", { where: { x: 3, y: 1 } }),
  water: simulation.create("water", { where: { x: 2, y: 1 } }),
});
