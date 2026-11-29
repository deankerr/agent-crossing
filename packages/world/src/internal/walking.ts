import * as Arr from "effect/Array";
import * as Option from "effect/Option";

import * as Cell from "../Cell.ts";

type At = typeof Cell.Cell.Type;

const STEPS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

const neighbors = (cell: At) =>
  Arr.getSomes(Arr.map(STEPS, ([dx, dy]) => Cell.at(cell.x + dx, cell.y + dy)));

/**
 * The shortest path from `from` to `to`, both included, by steps to the four
 * cells beside each one, entering only cells that are `open`. `from` need not
 * be open. The search is breadth first and never leaves the open cells, so
 * it is bounded by them.
 */
export const shortestPath = (from: At, to: At, open: (cell: At) => boolean) => {
  const cameFrom = new Map<string, At | undefined>([
    [Cell.key(from), undefined],
  ]);

  let frontier: At[] = [from];

  while (frontier.length > 0 && !cameFrom.has(Cell.key(to))) {
    const next: At[] = [];

    for (const cell of frontier) {
      for (const neighbor of neighbors(cell)) {
        const key = Cell.key(neighbor);

        if (!cameFrom.has(key) && open(neighbor)) {
          cameFrom.set(key, cell);
          next.push(neighbor);
        }
      }
    }

    frontier = next;
  }

  if (!cameFrom.has(Cell.key(to))) {
    return Option.none<Arr.NonEmptyReadonlyArray<At>>();
  }

  let path: Arr.NonEmptyReadonlyArray<At> = [to];

  for (
    let back = cameFrom.get(Cell.key(to));
    back !== undefined;
    back = cameFrom.get(Cell.key(back))
  ) {
    path = Arr.prepend(path, back);
  }

  return Option.some(path);
};
