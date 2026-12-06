import type * as Component from "../primitives/Component.ts";
import type * as Context from "./Context.ts";
import type * as Event from "./Event.ts";

/**
 * A reaction: its name, and a function called after every event, once for
 * each entity in the world that has its component, with the entity's id and
 * the event. It decides for itself whether the event matters to it, and can
 * only read and enqueue.
 */
export const make = <Of extends Component.Value>(
  name: string,
  component: Component.Component<Of>,
  run: (
    ctx: Context.Reacting,
    input: {
      readonly entityId: string;
      readonly event: typeof Event.Event.Type;
    }
  ) => void
) => ({ component, name, run });
