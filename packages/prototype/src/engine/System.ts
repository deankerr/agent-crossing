import type * as Schema from "effect/Schema";

import type * as Component from "../primitives/Component.ts";
import type * as Context from "./Context.ts";
import type * as Event from "./Event.ts";

/**
 * A system: its name, and a function called after every event, once for
 * each entity in the world that has its component, with the entity's id and
 * the event. It decides for itself whether the event matters to it.
 */
export const make = <Value extends Schema.Top & { readonly Type: Schema.Json }>(
  name: string,
  component: ReturnType<typeof Component.make<string, Value>>,
  run: (
    ctx: Context.Context,
    input: {
      readonly entityId: string;
      readonly event: typeof Event.Event.Type;
    }
  ) => void
) => ({ component, name, run });
