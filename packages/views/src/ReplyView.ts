import * as Cell from "@agent-crossing/world/Cell";
import type * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as Walk from "@agent-crossing/world/Walk";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";

import * as EventText from "./EventText.ts";
import { totals } from "./internal/tally.ts";
import { plural, rectText } from "./internal/words.ts";
import * as View from "./View.ts";

const walking = ({ walk }: typeof Entity.Walking.Type) => {
  const steps = Walk.steps(walk);
  const seconds = Math.ceil(Walk.duration(walk) / 1000);

  return `Walking to ${Cell.format(Walk.destination(walk))}: ${plural(steps, "step", "steps")}, about ${plural(seconds, "second", "seconds")}.`;
};

const loneWalk = (events: readonly (typeof Event.Event.Type)[]) => {
  const [only, ...others] = events;

  return only?._tag === "EntityWalked" && others.length === 0
    ? Option.some(only.entity)
    : Option.none();
};

const isFruitless = (events: readonly (typeof Event.Event.Type)[]) => {
  const [only, ...others] = events;

  return (
    only?._tag === "EntityShaken" &&
    only.fell.length === 0 &&
    others.length === 0
  );
};

const SENTENCES_SHOWN = 3;

const PADDING = 2;

const MAX_SIDE = 48;

const happened = (events: readonly (typeof Event.Event.Type)[]) => {
  if (events.length === 0) {
    return "Nothing changed: the command matched nothing that differs from what is already there.";
  }

  const told =
    events.length > SENTENCES_SHOWN
      ? [totals(events)]
      : Arr.map(events, (event) => `${EventText.sentence(event)}.`);

  return Arr.join(
    [...told, `(${plural(events.length, "event", "events")}.)`],
    " "
  );
};

const touchedBy = (events: readonly (typeof Event.Event.Type)[]) =>
  Region.bounding(Arr.flatMap(events, Event.cells));

const framed = (touched: typeof Region.Rect.Type, shown: string) => {
  const padded = Region.padded(touched, PADDING);

  return [
    "",
    Region.same(Region.cut(padded, MAX_SIDE), padded)
      ? `The events touched ${rectText(touched)}.`
      : `The events touched ${rectText(touched)}. The map below shows at most ${MAX_SIDE} × ${MAX_SIDE} cells, from the north-west corner, so it leaves some of them out.`,
    "",
    shown,
  ];
};

/**
 * The view that shows what the events did: a map of the rectangle they
 * touched, with a margin, cut from its north-west corner when it is large.
 * None when they touched no cell, when they are a lone walk, or a lone shake
 * that dropped nothing.
 */
export const view = (events: readonly (typeof Event.Event.Type)[]) =>
  Option.isSome(loneWalk(events)) || isFruitless(events)
    ? Option.none()
    : Option.map(touchedBy(events), (touched) =>
        View.ViewMap.make({
          rect: Region.cut(Region.padded(touched, PADDING), MAX_SIDE),
        })
      );

/**
 * The reply to an accepted command: what its events did, in a few sentences
 * or in totals when there are many, then the cells they touched and `shown`,
 * the text of the {@link view} of them, when there is one. A walk is told on
 * its own, as where it goes and how long it takes.
 */
export const text = (
  events: readonly (typeof Event.Event.Type)[],
  shown: Option.Option<string>
) =>
  Option.match(loneWalk(events), {
    onNone: () =>
      Arr.join(
        [
          happened(events),
          ...Option.match(Option.all({ shown, touched: touchedBy(events) }), {
            onNone: () => [],
            onSome: ({ shown: map, touched }) => framed(touched, map),
          }),
        ],
        "\n"
      ),
    onSome: walking,
  });
