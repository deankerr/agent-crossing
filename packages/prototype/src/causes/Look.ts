import * as Arr from "effect/Array";
import * as Schema from "effect/Schema";

import { Look as LookAction } from "../actions/Look.ts";
import { Label } from "../components/Label.ts";
import { Where } from "../components/Where.ts";
import { Show } from "../effects/Show.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimCause from "../engine/SimCause.ts";
import * as Space from "../engine/Space.ts";
import * as World from "../engine/World.ts";

/** The doer of a look is shown everything else within two rings of it. */
export const Look = SimCause.make({
  name: "look",
  on: LookAction.name,
  roles: Schema.Struct({ subject: Cast.role(Where.fields) }),
  run: (world, { subject }) => [
    Show.send(
      {},
      {
        entities: Arr.flatMap(Space.within(world, subject.where, 2), (id) => {
          const entity = world.entities[id];
          const where = Space.cellOf(world, id);

          if (
            id === subject.id ||
            entity === undefined ||
            where === undefined
          ) {
            return [];
          }

          const label = World.read(world, entity, Label);

          return [label === undefined ? { id, where } : { id, label, where }];
        }),
      }
    ),
  ],
});
