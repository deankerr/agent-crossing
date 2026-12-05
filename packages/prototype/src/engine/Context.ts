import type * as Schema from "effect/Schema";

import type * as Component from "../primitives/Component.ts";
import type * as Entity from "../primitives/Entity.ts";
import type * as Command from "./Command.ts";
import type * as World from "./World.ts";

/** Everything an action or a system can do. */
export interface Context {
  /**
   * A new entity from a prefab, in the world, with components of its own;
   * gives its id.
   */
  readonly create: (
    prefab: string,
    components: (typeof Entity.Entity.Type)["components"]
  ) => string;
  readonly enqueue: (request: typeof Command.Request.Type) => void;
  readonly set: <Value extends Schema.Top & { readonly Type: Schema.Json }>(
    id: string,
    component: ReturnType<typeof Component.make<string, Value>>,
    value: Value["Type"]
  ) => void;
  readonly unset: <Value extends Schema.Top & { readonly Type: Schema.Json }>(
    id: string,
    component: ReturnType<typeof Component.make<string, Value>>
  ) => void;
  readonly world: () => typeof World.World.Type;
}
