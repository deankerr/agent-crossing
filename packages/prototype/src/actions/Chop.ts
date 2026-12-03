import * as Schema from "effect/Schema";

import { HitPoints } from "../components/HitPoints.ts";
import { Where } from "../components/Where.ts";
import * as Action from "../engine/Action.ts";
import * as Cast from "../engine/Cast.ts";
import * as Cell from "../primitives/Cell.ts";

/**
 * Hit something within reach that has hit points, which takes one of them.
 * That is all a chop is: what a thing does when it has none left is not the
 * chop's to say.
 */
export const Chop = Action.make(
  "chop",
  Schema.Struct({
    subject: Cast.role(Where.fields),
    target: Cast.role({ ...Where.fields, ...HitPoints.fields }),
  }),
  (_world, { subject, target }) =>
    Cell.touches(subject.where, target.where)
      ? {
          events: [
            {
              changes: [
                {
                  component: HitPoints.name,
                  entity: target.id,
                  set: target.hitPoints - 1,
                },
              ],
              objects: [target.id],
              subject: subject.id,
              verb: "chop",
            },
          ],
        }
      : { refused: "out of reach" }
);
