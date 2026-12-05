import * as Arr from "effect/Array";
import { constVoid } from "effect/Function";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import * as Catalog from "./Catalog.ts";
import { IsInWorld } from "./components/IsInWorld.ts";
import type * as Command from "./engine/Command.ts";
import type * as Context from "./engine/Context.ts";
import type * as Event from "./engine/Event.ts";
import * as Queue from "./engine/Queue.ts";
import * as World from "./engine/World.ts";

type State = typeof World.World.Type;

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
  let world: State = {
    entities: {},
    nextId: 1,
    prefabs: Record.fromEntries(
      Arr.map(Catalog.prefabs, (prefab) => [prefab.name, prefab.components])
    ),
  };

  let queue: readonly Order[] = Queue.empty;
  const record: (typeof Event.Event.Type)[] = [];

  // The ids the next command and the next event will get. Both count from 1
  // and never repeat.
  let nextCommand = 1;
  let nextEvent = 1;

  const current = () => world;

  const replace = (entity: State["entities"][string]) => {
    world = {
      ...world,
      entities: { ...world.entities, [entity.id]: entity },
    };
  };

  // The engine's own operations, each telling `report` what it changed.
  const operations = (report: (change: Involved) => void) => {
    const create: Context.Context["create"] = (prefab, components) => {
      if (world.prefabs[prefab] === undefined) {
        throw new Error(`There is no prefab ${prefab}.`);
      }

      const id = World.newId(world, prefab);
      const own = { ...components, ...IsInWorld.of(true) };

      replace({ components: own, id, prefab });
      world = { ...world, nextId: world.nextId + 1 };

      for (const [component, became] of Record.toEntries(own)) {
        report({ became, component, entityId: id, found: null });
      }

      return id;
    };

    const set: Context.Context["set"] = (id, component, value) => {
      const entity = World.known(world, id);

      report({
        became: value,
        component: component.name,
        entityId: id,
        found: World.read(world, entity, component) ?? null,
      });

      replace({
        ...entity,
        components: { ...entity.components, ...component.of(value) },
      });
    };

    const unset: Context.Context["unset"] = (id, component) => {
      const entity = World.known(world, id);

      report({
        became: null,
        component: component.name,
        entityId: id,
        found: World.read(world, entity, component) ?? null,
      });

      replace({
        ...entity,
        components: Record.remove(entity.components, component.name),
      });
    };

    return { create, set, unset };
  };

  // Changes made outside an action are not recorded.
  const direct = operations(constVoid);

  // Puts a request on the queue as a command with a new id, and gives the id.
  const accept = (request: typeof Command.Request.Type) => {
    const id = nextCommand;

    nextCommand += 1;
    queue = Queue.enqueue(queue, { ...request, id });

    return id;
  };

  // What actions and systems are given to enqueue with. The loop that is
  // already running takes the command in its turn.
  const enqueue: Context.Context["enqueue"] = (request) => {
    accept(request);
  };

  const forSystems: Context.Context = {
    ...direct,
    enqueue,
    world: current,
  };

  // One command carried out: its action is called, with each change it makes
  // recorded, and the event that gives is assembled.
  const carryOut = (command: Order) => {
    const changes: Involved[] = [];

    const answer = actionOf(command.action)(
      {
        ...operations((change) => {
          changes.push(change);
        }),
        enqueue,
        world: current,
      },
      command
    );

    const id = nextEvent;

    nextEvent += 1;

    return {
      command,
      debug: answer.debug,
      id,
      involved: [...changes, ...answer.involved],
    };
  };

  // Every system, once for every entity in the world that has its component,
  // as the world is after the event.
  const notify = (event: typeof Event.Event.Type) => {
    const now = world;

    for (const system of Catalog.systems) {
      for (const entity of Record.values(now.entities)) {
        if (
          World.isIn(now, entity) &&
          World.read(now, entity, system.component) !== undefined
        ) {
          system.run(forSystems, { entityId: entity.id, event });
        }
      }
    }
  };

  /**
   * The core loop: take the next command off the queue, carry it out, add
   * its event to the record and notify the systems, until the queue is empty.
   * A throw leaves the commands after the thrown one on the queue.
   */
  const run = () => {
    for (
      let next = Queue.take(queue);
      Option.isSome(next);
      next = Queue.take(queue)
    ) {
      const [command, rest] = next.value;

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
    world: current,
  };
};
