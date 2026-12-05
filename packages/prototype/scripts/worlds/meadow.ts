import type * as Simulation from "../../src/Simulation.ts";

/**
 * Luna, an apple tree, water and an apple:
 *
 *   y=1   . . . T . .        T apple tree
 *   y=2   . . L . ~ a        L Luna, ~ water, a apple
 */
export const build = (simulation: ReturnType<typeof Simulation.make>) => ({
  apple: simulation.create("apple", { where: { x: 5, y: 2 } }),
  luna: simulation.create("character", { name: "Luna", where: { x: 2, y: 2 } }),
  tree: simulation.create("apple tree", { where: { x: 3, y: 1 } }),
  water: simulation.create("water", { where: { x: 4, y: 2 } }),
});
