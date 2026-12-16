import type * as Cell from "../../src/primitives/Cell.ts";
import type * as Simulation from "../../src/Simulation.ts";

/**
 * Luna with an axe, a shovel and a sledgehammer, in a garden with two places
 * to stand, each with something to work on one step to each side, and Fred
 * with no tools:
 *
 *   y=0   . . . . . . . . .
 *   y=1   . R . . . B . . .        R rock, B berry bush, holding three berries
 *   y=2   . 1 ~ . f 2 T . .        ~ water, f flower patch, T apple tree,
 *   y=3   . s P . . S . . .          holding three apples
 *   y=4   . . . . . . . . a        s stump, P Fred, S sign, a apple
 *   y=5   . . . . . . . . f        f another flower patch
 *
 * Luna is built at the cell given: `byTheRock` (1) or `byTheBush` (2).
 */
export const byTheRock = { x: 1, y: 2 };

export const byTheBush = { x: 5, y: 2 };

export const build = (
  simulation: ReturnType<typeof Simulation.make>,
  luna: typeof Cell.Cell.Type
) => {
  const berries = [
    simulation.create("berry", { isInWorld: null }),
    simulation.create("berry", { isInWorld: null }),
    simulation.create("berry", { isInWorld: null }),
  ];

  const apples = [
    simulation.create("apple", { isInWorld: null }),
    simulation.create("apple", { isInWorld: null }),
    simulation.create("apple", { isInWorld: null }),
  ];

  return {
    apple: simulation.create("apple", { where: { x: 8, y: 4 } }),
    apples,
    berries,
    bush: simulation.create("berry bush", {
      holds: berries,
      where: { x: 5, y: 1 },
    }),
    fred: simulation.create("character", {
      name: "Fred",
      where: { x: 2, y: 3 },
    }),
    luna: simulation.create("character", {
      hasAxe: true,
      hasShovel: true,
      hasSledgehammer: true,
      name: "Luna",
      where: luna,
    }),
    patch: simulation.create("flower patch", { where: { x: 4, y: 2 } }),
    patchByTheApple: simulation.create("flower patch", {
      where: { x: 8, y: 5 },
    }),
    rock: simulation.create("rock", { where: { x: 1, y: 1 } }),
    sign: simulation.create("sign", {
      message: "Mind the flowers.",
      where: { x: 5, y: 3 },
    }),
    stump: simulation.create("stump", { where: { x: 1, y: 3 } }),
    tree: simulation.create("apple tree", {
      holds: apples,
      where: { x: 6, y: 2 },
    }),
    water: simulation.create("water", { where: { x: 2, y: 2 } }),
  };
};
