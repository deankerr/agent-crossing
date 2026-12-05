import * as Arr from "effect/Array";
import { constVoid } from "effect/Function";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import * as Catalog from "./Catalog.ts";
import type * as Command from "./engine/Command.ts";
import type * as Context from "./engine/Context.ts";
import type * as Event from "./engine/Event.ts";
import * as World from "./engine/World.ts";

type Order = typeof Command.Command.Type;

type Involved = typeof Event.Involved.Type;

// The action a command names, or an exception when there is none.
const actionOf = (name: string) =>
  Option.getOrThrowWith(
    Arr.findFirst(Record.toEntries(Catalog.actions), ([key]) => key === name),
    () => new Error(`There is no action ${name}.`)
  )[1];

/**
 * A simulation: one world, which starts empty, a queue of commands, and the
 * record of every event so far. The queue and the record last across calls.
 *
 * `create` builds the world directly. No entity is ever deleted: one that
 * leaves the world loses `isInWorld` and keeps the rest. `send` puts a
 * command on the queue, with an id, runs the loop until the queue is empty,
 * and gives back the id. `events` gives the record and `world` the world as
 * it is now.
 */
export const make = () => {
  let world = World.make(Catalog.prefabs);
  let queue: readonly Order[] = [];
  const record: (typeof Event.Event.Type)[] = [];

  // The ids the next command and the next event will get. Both count from 1
  // and never repeat.
  let nextCommand = 1;
  let nextEvent = 1;

  // The world's changes, each telling `report` what it changed.
  const changes = (report: (change: Involved) => void) => {
    const create: Context.Context["create"] = (prefab, components) => {
      const made = World.create(world, prefab, components);
      const { id } = made;

      ({ world } = made);

      for (const [component, became] of Record.toEntries(made.components)) {
        report({ became, component, entityId: id, found: null });
      }

      return id;
    };

    const set: Context.Context["set"] = (entityId, component, value) => {
      report({ ...World.read(world, entityId, component), became: value });
      world = World.set(world, entityId, component, value);
    };

    const unset: Context.Context["unset"] = (entityId, component) => {
      report({ ...World.read(world, entityId, component), became: null });
      world = World.unset(world, entityId, component);
    };

    return { create, set, unset };
  };

  // Puts a request on the queue as a command with a new id, and gives the id.
  const accept = (request: typeof Command.Request.Type) => {
    const id = nextCommand;

    nextCommand += 1;
    queue = [...queue, { ...request, id }];

    return id;
  };

  // The context, with changes reported to `report`.
  const context = (report: (change: Involved) => void) =>
    ({
      ...changes(report),
      enqueue: (request) => {
        accept(request);
      },
      having: (component) => World.having(world, component),
      read: (entityId, component) => World.read(world, entityId, component),
    }) satisfies Context.Context;

  // Changes made outside an action are not recorded.
  const direct = context(constVoid);

  // One command carried out: its action is called, with each change it makes
  // recorded, and the event that gives is assembled.
  const carryOut = (command: Order) => {
    const made: Involved[] = [];

    const answer = actionOf(command.action)(
      context((change) => {
        made.push(change);
      }),
      command
    );

    const id = nextEvent;

    nextEvent += 1;

    return {
      command,
      debug: answer.debug,
      id,
      involved: [...made, ...answer.involved],
    };
  };

  // Every system, once for every entity in the world that has its component,
  // as the world is after the event.
  const notify = (event: typeof Event.Event.Type) => {
    const now = world;

    for (const system of Catalog.systems) {
      for (const entityId of World.having(now, system.component)) {
        system.run(direct, { entityId, event });
      }
    }
  };

  /**
   * The core loop: take the next command off the queue, carry it out, add
   * its event to the record and notify the systems, until the queue is empty.
   * A throw leaves the commands after the thrown one on the queue.
   */
  const run = () => {
    while (Arr.isReadonlyArrayNonEmpty(queue)) {
      const [command, ...rest] = queue;

      queue = rest;

      const event = carryOut(command);

      record.push(event);
      notify(event);
    }
  };

  // A command from outside: it joins the queue, and the loop runs until the
  // queue is empty again. Gives the command's id.
  const send = (request: typeof Command.Request.Type) => {
    const id = accept(request);

    run();

    return id;
  };

  return {
    create: direct.create,
    events: () => Arr.copy(record),
    send,
    world: () => world,
  };
};
