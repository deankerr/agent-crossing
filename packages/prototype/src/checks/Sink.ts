import * as Schema from "effect/Schema";

import { Sinkable } from "../components/Sinkable.ts";
import { Sinks } from "../components/Sinks.ts";
import { Where } from "../components/Where.ts";
import * as Cast from "../engine/Cast.ts";
import * as Check from "../engine/Check.ts";

/**
 * What can be sunk, sharing a cell with what sinks things, sinks: it is no
 * longer anywhere. The check does not know how the two came to share a cell.
 */
export const Sink = Check.make(
  "sink",
  Schema.Struct({
    sinker: Cast.role(Sinks.fields),
    sunk: Cast.role(Sinkable.fields),
  }),
  (_world, { sinker, sunk }) => [
    {
      changes: [{ entity: sunk.id, remove: Where.name }],
      objects: [sinker.id],
      subject: sunk.id,
      verb: "sink",
    },
  ]
);
