import * as Schema from "effect/Schema";

import * as Cell from "../primitives/Cell.ts";
import * as Entity from "../primitives/Entity.ts";
import type * as Event from "./Event.ts";
import type * as World from "./World.ts";

/**
 * What an action is given: who does it, what it is done to, and a cell or a
 * prefab where the action needs one. Entities are named by id, so that an
 * input can be stored in the schedule.
 */
export const Input = Schema.Struct({
  cell: Schema.optionalKey(Cell.Cell),
  name: Schema.optionalKey(Schema.String),
  prefab: Schema.optionalKey(Schema.String),
  subject: Schema.optionalKey(Entity.Id),
  target: Schema.optionalKey(Entity.Id),
});

/**
 * Something that can be asked for. An action reads the components it cares
 * about and says what happened: it changes nothing itself. Each action has a
 * file of its own under `actions/`, and none is named here.
 */
export const make = (
  name: string,
  run: (
    world: typeof World.World.Type,
    input: typeof Input.Type
  ) => typeof Event.Outcome.Type
) => ({ name, run });

export const missing = { refused: "no such entity" } as const;
