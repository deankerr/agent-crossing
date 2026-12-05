import type * as Component from "../primitives/Component.ts";
import type * as Entity from "../primitives/Entity.ts";
import type * as Command from "./Command.ts";

/**
 * Everything an action or a system can do, all by entity id. Reads always
 * see the world as it is now.
 */
export interface Context {
  /**
   * One component of one entity, as a fact that can be cited as it stands:
   * `found` is `null` when the component is not set. It reads any entity the
   * world knows of, in the world or not, and throws for an id it never knew.
   */
  readonly read: <Of extends Component.Value>(
    entityId: string,
    component: Component.Component<Of>
  ) => {
    readonly component: string;
    readonly entityId: string;
    readonly found: Of["Type"] | null;
  };

  /** The ids of the entities in the world that have a component. */
  readonly having: <Of extends Component.Value>(
    component: Component.Component<Of>
  ) => readonly string[];

  /** Each change an action makes is recorded into its event. */
  readonly set: <Of extends Component.Value>(
    entityId: string,
    component: Component.Component<Of>,
    value: Of["Type"]
  ) => void;
  readonly unset: <Of extends Component.Value>(
    entityId: string,
    component: Component.Component<Of>
  ) => void;

  /**
   * A new entity from a prefab, in the world, with components of its own;
   * gives its id.
   */
  readonly create: (
    prefab: string,
    components: (typeof Entity.Entity.Type)["components"]
  ) => string;

  /** A command to carry out in its turn, after those already waiting. */
  readonly enqueue: (request: typeof Command.Request.Type) => void;
}
