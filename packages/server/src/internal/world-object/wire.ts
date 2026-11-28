import * as Event from "@agent-crossing/world/Event";
import * as Refusal from "@agent-crossing/world/Refusal";
import * as Schema from "effect/Schema";

import * as StreamFrame from "../../StreamFrame.ts";

/** What the World object answers to a command. */
export const Verdict = Schema.TaggedUnion({
  /** The command's events, told in words with a map of what they touched. */
  Accepted: { text: Schema.String },
  Refused: { refusal: Refusal.Refusal },
});

/** Where to resume the history: after which sequence number, if any, and the oldest time still wanted, if any. */
export const ResumeFrom = Schema.Struct({
  after: Schema.OptionFromNullOr(Event.Seq),
  floor: Schema.OptionFromNullOr(Event.Timestamp),
});

/**
 * What the World object's resumed history carries: first where delivery
 * starts, after which sequence number and whether events before it were
 * skipped; then every event after it, stored and live; and heartbeats that
 * keep the call open.
 */
export const ResumeItem = Schema.TaggedUnion({
  Started: { after: Event.Seq, truncated: Schema.Boolean },
  Happened: { seq: Event.Seq, event: Event.Event },
  Heartbeat: {},
});

/** What the World object's stream carries: its frames, and heartbeats that keep the call open. */
export const StreamItem = Schema.TaggedUnion({
  Frame: { frame: StreamFrame.StreamFrame },
  Heartbeat: {},
});
