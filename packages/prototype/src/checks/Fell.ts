import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import { HitPoints } from "../components/HitPoints.ts";
import { Remains } from "../components/Remains.ts";
import { Where } from "../components/Where.ts";
import * as Cast from "../engine/Cast.ts";
import * as Check from "../engine/Check.ts";
import * as World from "../engine/World.ts";
import * as Cell from "../primitives/Cell.ts";

/**
 * An entity with no hit points left comes down. It leaves its cell, what it
 * leaves behind appears there, and what it scatters falls into the cells
 * around it, one to a cell in their fixed order. The check does not know why
 * the hit points ran out.
 */
export const Fell = Check.make(
  "fell",
  Schema.Struct({
    felled: Cast.role({
      ...HitPoints.fields,
      ...Remains.fields,
      ...Where.fields,
    }),
  }),
  (world, { felled }) => {
    if (felled.hitPoints > 0) {
      return [];
    }

    const left = World.newId(world, felled.remains.left);

    return [
      {
        changes: [{ entity: felled.id, remove: Where.name }],
        objects: [],
        subject: felled.id,
        verb: "come down",
      },
      {
        changes: [
          { create: felled.remains.left, entity: left },
          { component: Where.name, entity: left, set: felled.where },
        ],
        objects: [felled.id],
        subject: left,
        verb: "remain",
      },
      ...Arr.map(
        Arr.zip(felled.remains.scattered, Cell.around(felled.where)),
        ([prefab, cell], index) => {
          const fallen = World.newId(world, prefab, index + 1);

          return {
            changes: [
              { create: prefab, entity: fallen },
              { component: Where.name, entity: fallen, set: cell },
            ],
            objects: [felled.id],
            subject: fallen,
            verb: "fall",
          };
        }
      ),
    ];
  }
);
