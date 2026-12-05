import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";
import * as Result from "effect/Result";
import type * as Types from "effect/Types";

import * as Catalog from "./Catalog.ts";
import { Name } from "./components/Name.ts";
import type * as Event from "./engine/Event.ts";
import * as Input from "./engine/Input.ts";
import * as Perform from "./engine/Perform.ts";
import * as Queue from "./engine/Queue.ts";
import type * as Send from "./engine/Send.ts";
import type * as SimAction from "./engine/SimAction.ts";
import * as World from "./engine/World.ts";

type State = typeof World.World.Type;

type Performed = typeof Event.Performed.Type;

type Target = typeof Send.Target.Type;

type Data = typeof Send.Data.Type;

// An input from its parts, leaving out those not given.
const input = (
  subject: string | undefined,
  action: string,
  target: Target | undefined,
  data: Data | undefined
) => {
  const made: Types.Mutable<typeof Input.Input.Type> = { action };

  if (subject !== undefined) {
    made.subject = subject;
  }

  if (target !== undefined) {
    made.target = target;
  }

  if (data !== undefined) {
    made.data = data;
  }

  return made;
};

/**
 * A simulation: one world, and the only way in to it. It starts empty.
 * Everything it takes and gives back is plain data that could cross a wire.
 *
 * Each way of sending one action resolves it against the world, or fails
 * with the reason it cannot, and then performs it and everything it sets
 * off, one at a time, until the queue is empty: always the waiting action of
 * the lowest sequence, and of those the first to arrive. It gives back every
 * action performed, in order, with its events.
 *
 * - `sendAs` sends an action done by an entity, `sendAsLuna` by the entity
 *   named Luna, and `sendAsAnon` by nobody
 * - `edit` sends an action by nobody and performs it alone: what it would
 *   set off is dropped, so a world can be built without anything happening
 * - `look` gives every entity as it is now, with all of its components
 */
export const make = () => {
  const empty: State = {
    entities: {},
    nextId: 1,
    prefabs: Record.fromEntries(
      Arr.map(Catalog.prefabs, (prefab) => [prefab.name, prefab.components])
    ),
  };

  let state = { number: 1, sequence: 0, world: empty };

  // Performs actions from the queue until it is empty.
  const run = (first: typeof SimAction.Action.Type, queues: boolean) => {
    let { number, sequence, world } = state;

    let waiting = Queue.enqueue(Queue.empty, first);

    const performed: Performed[] = [];

    for (
      let next = Queue.take(waiting);
      Option.isSome(next);
      next = Queue.take(waiting)
    ) {
      const [action, rest] = next.value;

      const done = Perform.perform(
        Catalog,
        world,
        action,
        Math.max(number, action.number + 1),
        queues
      );

      ({ next: number, world } = done);
      sequence = Math.max(sequence, action.sequence + 1);
      waiting = Arr.reduce(done.queued, rest, Queue.enqueue);
      performed.push({ ...action, events: done.events });
    }

    state = { number, sequence, world };

    return performed;
  };

  const send = (asked: typeof Input.Input.Type, queues: boolean) =>
    Result.map(
      Input.resolve(Catalog.actions, state.world, asked, {
        number: state.number,
        sequence: state.sequence,
      }),
      (action) => run(action, queues)
    );

  const luna = () =>
    Arr.findFirst(
      Record.values(state.world.entities),
      (entity) => World.read(state.world, entity, Name) === "Luna"
    );

  return {
    edit: (action: string, target?: Target, data?: Data) =>
      send(input(undefined, action, target, data), false),

    look: () =>
      Arr.map(Record.keys(state.world.entities), (id) =>
        World.view(state.world, id)
      ),

    sendAs: (subject: string, action: string, target?: Target, data?: Data) =>
      send(input(subject, action, target, data), true),

    sendAsAnon: (action: string, target?: Target, data?: Data) =>
      send(input(undefined, action, target, data), true),

    sendAsLuna: (action: string, target?: Target, data?: Data) =>
      Option.match(luna(), {
        onNone: () => Result.fail(new Input.UnknownEntity({ entity: "Luna" })),
        onSome: (entity) => send(input(entity.id, action, target, data), true),
      }),
  };
};
