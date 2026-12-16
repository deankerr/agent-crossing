import type * as Component from "../primitives/Component.ts";
import type * as Entity from "../primitives/Entity.ts";
import type * as Command from "./Command.ts";

/**
 * What an action and a reaction can both do, all by entity id: read the
 * world. Reads always see the world as it is now.
 */
export interface Reading {
  /**
   * One component of one entity, as a fact a check can hold as it stands:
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
}

/** What a reaction can do: read the world, and enqueue. */
export interface Reacting extends Reading {
  /**
   * A command to carry out in its turn, after those already waiting. The
   * engine gives it the reaction and the entity as its issuer, and the event
   * as what it responds to.
   */
  readonly enqueue: (request: typeof Command.Request.Type) => void;
}

/**
 * What an action can do: read the world, change it, and create in it. Each
 * change is recorded into the action's event.
 */
export interface Acting extends Reading {
  /**
   * A new entity, as the simulation's `create` makes one, and its id: every
   * component it starts with is recorded as a change from `null`. A given
   * value of `null` is not set. An unknown prefab throws.
   */
  readonly create: (
    prefab: string,
    components: (typeof Entity.Entity.Type)["components"]
  ) => string;

  /** `set` and `unset` throw for an id the world never knew. */
  readonly set: <Of extends Component.Value>(
    entityId: string,
    component: Component.Component<Of>,
    value: Of["Type"]
  ) => void;
  readonly unset: <Of extends Component.Value>(
    entityId: string,
    component: Component.Component<Of>
  ) => void;
}
