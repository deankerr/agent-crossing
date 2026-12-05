import * as Arr from "effect/Array";
import * as Option from "effect/Option";

/** A first-in, first-out queue with nothing waiting. */
export const empty: readonly never[] = [];

/** The queue with one more item waiting at the back. */
export const enqueue = <Item>(queue: readonly Item[], item: Item) => [
  ...queue,
  item,
];

/** The item at the front and the queue without it, or nothing when empty. */
export const take = <Item>(queue: readonly Item[]) =>
  Option.map(Arr.head(queue), (head) => [head, Arr.drop(queue, 1)] as const);
