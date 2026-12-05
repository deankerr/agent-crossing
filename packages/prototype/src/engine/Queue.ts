import * as Arr from "effect/Array";
import * as Option from "effect/Option";

/** What a queue can order: a step of the world, then an order of arrival. */
interface Ordered {
  readonly number: number;
  readonly sequence: number;
}

/** A queue with nothing waiting. A queue is the actions waiting, in no order. */
export const empty: readonly never[] = [];

/** The queue with one more item waiting. */
export const enqueue = <Item extends Ordered>(
  queue: readonly Item[],
  item: Item
) => [...queue, item];

// Whether one item is taken before another: by sequence, then number.
const before = (a: Ordered, b: Ordered) =>
  a.sequence < b.sequence || (a.sequence === b.sequence && a.number < b.number);

/**
 * The next item, the one of the lowest sequence and of those the lowest
 * number, and the queue without it; or nothing, when the queue is empty.
 */
export const take = <Item extends Ordered>(queue: readonly Item[]) =>
  Option.map(Arr.head(queue), (head) => {
    const next = Arr.reduce(queue, head, (first, item) =>
      before(item, first) ? item : first
    );

    return [next, Arr.filter(queue, (item) => item !== next)] as const;
  });
