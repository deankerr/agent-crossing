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
