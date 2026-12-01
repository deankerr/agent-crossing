import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import * as Record from "effect/Record";

import { Label } from "../components/Label.ts";
import { Name } from "../components/Name.ts";
import type * as Component from "../primitives/Component.ts";
import type * as Entity from "../primitives/Entity.ts";
import * as Grammar from "../primitives/Grammar.ts";
import type * as Event from "./Event.ts";
import * as Space from "./Space.ts";
import * as World from "./World.ts";

type Thing = typeof Entity.Entity.Type;

type State = typeof World.World.Type;

type Components = readonly Pick<
  ReturnType<typeof Component.make>,
  "describe" | "name"
>[];

/** The noun an entity is read as: its label, or its prefab's name. */
export const noun = (world: State, entity: Thing) =>
  World.read(world, entity, Label) ?? entity.prefab;

/** What an entity is called: its name, or its noun. */
export const label = (world: State, entity: Thing) =>
  World.read(world, entity, Name) ?? noun(world, entity);

/**
 * Entities as they are said in a sentence. A named one goes by its name.
 * One that is out in the world is "the", and one that is not yet is "a".
 * Several of a sort are counted: "three apples".
 */
export const said = (world: State, entities: readonly Thing[]) =>
  Grammar.list(
    Arr.map(
      Record.values(Arr.groupBy(entities, (entity) => label(world, entity))),
      (group) => {
        const [first] = group;

        if (World.read(world, first, Name) !== undefined) {
          return label(world, first);
        }

        if (group.length > 1) {
          return `${Grammar.count(group.length)} ${Grammar.plural(noun(world, first))}`;
        }

        return Space.cellOf(world, first) === undefined
          ? Grammar.a(noun(world, first))
          : `the ${noun(world, first)}`;
      }
    )
  );

/** One event as a sentence: who, does what, to what, and any words the action added. */
export const event = (world: State, told: typeof Event.Event.Type) =>
  Grammar.sentence([
    told.subject === undefined ? "" : said(world, [told.subject]),
    told.subject === undefined ? told.verb : Grammar.does(told.verb),
    said(world, told.objects),
    told.detail ?? "",
  ]);

const pointed = (world: State, id: string) => {
  const entity = World.locate(world, id);

  if (entity === undefined) {
    return id;
  }

  return World.read(world, entity, Name) === undefined
    ? `the ${noun(world, entity)} (${id})`
    : `${label(world, entity)} (${id})`;
};

/**
 * One change as a sentence, read in the world as it is once the change is
 * made. A component says what its own value means, and one that says nothing
 * is given by name.
 */
export const change = (
  world: State,
  components: Components,
  changed: typeof Event.Change.Type
) => {
  if ("schedule" in changed) {
    const { target } = changed.schedule.input;

    return Grammar.sentence([
      `at tick ${changed.schedule.at},`,
      target === undefined ? "the world" : pointed(world, target),
      `will ${changed.schedule.action}`,
    ]);
  }

  if ("create" in changed) {
    return Grammar.sentence([pointed(world, changed.entity), "now exists"]);
  }

  if ("into" in changed) {
    return Grammar.sentence([
      pointed(world, changed.entity),
      "is now in",
      pointed(world, changed.into),
    ]);
  }

  if ("outOf" in changed) {
    return Grammar.sentence([
      pointed(world, changed.entity),
      "is no longer in",
      pointed(world, changed.outOf),
    ]);
  }

  if ("remove" in changed) {
    return Grammar.sentence([
      pointed(world, changed.entity),
      `no longer has its ${changed.remove}`,
    ]);
  }

  return Grammar.sentence([
    pointed(world, changed.entity),
    "is now",
    Option.getOrUndefined(
      Arr.findFirst(components, (component) =>
        Option.fromUndefinedOr(
          component.describe({ [changed.component]: changed.set }, world.tick)
        )
      )
    ) ?? `given a ${changed.component}`,
  ]);
};

/**
 * One entity as a sentence: what it is, what each of its components says of
 * it, and what it holds.
 */
export const entity = (world: State, components: Components, thing: Thing) => {
  const facts = [
    ...Arr.flatMap(components, (component) => {
      const fact = component.describe(thing.components, world.tick);

      return fact === undefined ? [] : [fact];
    }),
    ...(thing.inventory.length === 0
      ? []
      : [`holding ${said(world, thing.inventory)}`]),
  ];

  return Grammar.sentence([
    pointed(world, thing.id),
    facts.length === 0 ? "is nowhere" : `is ${Grammar.list(facts)}`,
  ]);
};
