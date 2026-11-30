import * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as Refusal from "@agent-crossing/world/Refusal";
import * as Schema from "effect/Schema";

/** What the World object answers to a command. */
export const Verdict = Schema.TaggedUnion({
  /**
   * The events the command caused, in order, each with the sequence number
   * it was stored under; none when it matched nothing to change.
   */
  Accepted: {
    events: Schema.Array(Schema.Struct({ seq: Event.Seq, event: Event.Event })),
  },
  Refused: { refusal: Refusal.Refusal },
});

/**
 * What following the World object's events carries: first where it starts,
 * after `cursor`, and `truncated` when events asked for were skipped; then
 * every event after it in order; and heartbeats that keep the call open.
 */
export const FollowItem = Schema.TaggedUnion({
  Started: { cursor: Event.Seq, truncated: Schema.Boolean },
  Happened: { seq: Event.Seq, event: Event.Event },
  Heartbeat: {},
});

/**
 * The entities in a region, or in the whole world, at the moment `at` of
 * the World object's clock: each as it is stored, oldest first, a walking
 * entity counted where it has got to but kept with its `cell` the end of its
 * walk and its `walk`; and the sequence number of the last event they
 * include.
 */
export const Seen = Schema.Struct({
  cursor: Event.Seq,
  at: Event.Timestamp,
  entities: Schema.Array(Entity.Entity),
});

/** The latest stored events, oldest first, and the sequence number of the last event. */
export const Latest = Schema.Struct({
  cursor: Event.Seq,
  events: Schema.Array(Schema.Struct({ seq: Event.Seq, event: Event.Event })),
});
