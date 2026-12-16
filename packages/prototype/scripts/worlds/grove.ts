import type * as Simulation from "../../src/Simulation.ts";

/**
 * Luna with an axe beside an apple tree that holds three apples, laid out so
 * that what lands around the tree, in reading order, lands where the story
 * needs, and a lone apple tree, holding nothing, with nobody near it:
 *
 *   y=0   . . . . . . . . .
 *   y=1   . m L . . . . . .        m mushroom, L Luna
 *   y=2   . ~ T . F . . . t        T apple tree, ~ water, F campfire
 *   y=3   . . . . . . . . .        t lone apple tree
 */
export const build = (simulation: ReturnType<typeof Simulation.make>) => {
  const apples = [
    simulation.create("apple", { isInWorld: null }),
    simulation.create("apple", { isInWorld: null }),
    simulation.create("apple", { isInWorld: null }),
  ];

  return {
    apples,
    campfire: simulation.create("campfire", { where: { x: 4, y: 2 } }),
    lone: simulation.create("apple tree", { where: { x: 8, y: 2 } }),
    luna: simulation.create("character", {
      hasAxe: true,
      name: "Luna",
      where: { x: 2, y: 1 },
    }),
    mushroom: simulation.create("mushroom", { where: { x: 1, y: 1 } }),
    tree: simulation.create("apple tree", {
      holds: apples,
      where: { x: 2, y: 2 },
    }),
    water: simulation.create("water", { where: { x: 1, y: 2 } }),
  };
};
