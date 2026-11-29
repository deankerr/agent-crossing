import * as Landscape from "@agent-crossing/generator/Landscape";
import * as Arr from "effect/Array";

import { built } from "./built.ts";

/** A landscape from the generator, laid by the same commands it sends. */
export const landscapeWorld = (spec: Landscape.Spec) =>
  built(
    Arr.map(Landscape.commands(spec), (command) => ({
      command,
      laying: `the landscape of seed ${spec.seed}`,
    }))
  );
