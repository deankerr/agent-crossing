import type * as Simulation from "../../src/Simulation.ts";

/**
 * Two waters in one cell, and an apple beside them:
 *
 *   y=1   ~ a        ~ two waters, a apple
 */
export const build = (simulation: ReturnType<typeof Simulation.make>) => ({
  apple: simulation.create("apple", { where: { x: 2, y: 1 } }),
  pool: { x: 1, y: 1 },
  waters: [
    simulation.create("water", { where: { x: 1, y: 1 } }),
    simulation.create("water", { where: { x: 1, y: 1 } }),
  ] as const,
});
