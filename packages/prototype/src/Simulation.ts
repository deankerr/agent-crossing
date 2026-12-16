import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import * as Catalog from "./Catalog.ts";
import { IsInWorld } from "./components/IsInWorld.ts";
import { PrefabName } from "./components/PrefabName.ts";
import type * as Command from "./engine/Command.ts";
import type * as Context from "./engine/Context.ts";
import type * as Event from "./engine/Event.ts";
import * as World from "./engine/World.ts";
import type * as Entity from "./primitives/Entity.ts";

type Order = typeof Command.Command.Type;

type Change = typeof Event.Change.Type;

type State = typeof World.World.Type;

// The action a command names, or an exception when there is none.
const actionOf = (name: string) =>
  Option.getOrThrowWith(
    Arr.findFirst(Record.toEntries(Catalog.actions), ([key]) => key === name),
    () => new Error(`There is no action ${name}.`)
  )[1];

// The prefab of a name, or an exception when there is none.
const prefabNamed = (name: string) =>
  Option.getOrThrowWith(
    Arr.findFirst(Catalog.prefabs, (prefab) => prefab.name === name),
    () => new Error(`There is no prefab ${name}.`)
  );

/**
 * A world rebuilt from a start and events: every change the events record,
 * applied in order.
 */
export const replay = (
  start: State,
  events: readonly (typeof Event.Event.Type)[]
) =>
  Arr.reduce(
    Arr.flatMap(events, (event) => event.changes),
    start,
    World.apply
  );

/**
 * A simulation: one world, which starts empty, a queue of commands, and the
 * record of every event so far. The queue and the record last across calls.
 *
 * `create` builds the world directly, unrecorded; an action's `ctx.create`
 * makes an entity the same way, recorded in its event. No entity is ever
 * deleted: one that leaves the world loses `isInWorld` and keeps the rest.
 * `send` puts a command on the queue, with an id, runs the loop until the
 * queue is empty, and gives back the id. `events` gives the record, `start`
 * the world the record starts from, and `world` the world as it is now.
 */
export const make = () => {
  let world = World.make();
  let queue: readonly Order[] = [];
  const record: (typeof Event.Event.Type)[] = [];

  // The world as it stood when the first command was sent.
  let started: Option.Option<State> = Option.none();

  // The ids the next command and the next event will get. Both count from 1
  // and never repeat.
  let nextCommand = 1;
  let nextEvent = 1;

  // Puts a command on the queue with a new id, and gives the id.
  const accept = (order: Omit<Order, "id">) => {
    const id = nextCommand;

    nextCommand += 1;
    queue = [...queue, { ...order, id }];

    return id;
  };

  // Reads of the world as it is now, for an action or a reaction.
  const reading: Context.Reading = {
    having: (component) => World.having(world, component),
    read: (entityId, component) => World.read(world, entityId, component),
  };

  // A new entity, each component it starts with written as a change from
  // `null`, and its id: the prefab's components, its name as `prefab`,
  // `isInWorld`, then the components given over the prefab's. A given value
  // of `null` is not set.
  const build = (
    prefab: string,
    components: (typeof Entity.Entity.Type)["components"],
    write: (change: Change) => void
  ) => {
    const entityId = World.newId(world, prefab);

    const starting = Record.toEntries({
      ...prefabNamed(prefab).components,
      ...PrefabName.of(prefab),
      ...IsInWorld.of(true),
      ...components,
    });

    for (const [component, became] of starting) {
      if (became !== null) {
        write({ became, component, entityId, found: null });
      }
    }

    return entityId;
  };

  // One command carried out: its action is called, with each change it makes
  // applied to the world and recorded, and the event that gives is assembled.
  const carryOut = (command: Order) => {
    const made: Change[] = [];

    const commit = (change: Change) => {
      world = World.apply(world, change);
      made.push(change);
    };

    const acting: Context.Acting = {
      ...reading,
      create: (prefab, components) => build(prefab, components, commit),
      set: (entityId, component, value) => {
        commit({ ...World.read(world, entityId, component), became: value });
      },
      unset: (entityId, component) => {
        commit({ ...World.read(world, entityId, component), became: null });
      },
    };

    const answer = actionOf(command.action)(acting, command);

    const id = nextEvent;

    nextEvent += 1;

    return { changes: made, checks: answer.checks, command, id };
  };

  // Every reaction, once for every entity in the world that has its
  // component, as the world is after the event. What each enqueues is issued
  // by the reaction and that entity, in response to the event.
  const notify = (event: typeof Event.Event.Type) => {
    const now = world;

    for (const reaction of Catalog.reactions) {
      for (const entityId of World.having(now, reaction.component)) {
        reaction.run(
          {
            ...reading,
            enqueue: (request) => {
              accept({
                ...request,
                issuer: { entityId, reaction: reaction.name },
                respondsTo: event.id,
              });
            },
          },
          { entityId, event }
        );
      }
    }
  };

  /**
   * The core loop: take the next command off the queue, carry it out, add
   * its event to the record and notify the reactions, until the queue is
   * empty. What the reactions enqueue in response to an event goes to the
   * front of the queue, in the order it was enqueued: everything that follows
   * from a command is resolved before the next command that was waiting. A
   * throw leaves the commands after the thrown one on the queue.
   */
  const run = () => {
    while (Arr.isReadonlyArrayNonEmpty(queue)) {
      const [command, ...waiting] = queue;

      queue = waiting;

      const event = carryOut(command);

      record.push(event);

      queue = [];
      notify(event);
      queue = [...queue, ...waiting];
    }
  };

  // A command from outside: it joins the queue, and the loop runs until the
  // queue is empty again. Gives the command's id.
  const send = (
    request: typeof Command.Request.Type,
    issuer: typeof Command.Issuer.Type
  ) => {
    if (Option.isNone(started)) {
      started = Option.some(world);
    }

    const id = accept({ ...request, issuer });

    run();

    return id;
  };

  // The developer's way to build a world, unrecorded. Gives the id.
  const create = (
    prefab: string,
    components: (typeof Entity.Entity.Type)["components"]
  ) =>
    build(prefab, components, (change) => {
      world = World.apply(world, change);
    });

  return {
    create,
    events: () => Arr.copy(record),
    send,
    start: () => Option.getOrElse(started, () => world),
    world: () => world,
  };
};
