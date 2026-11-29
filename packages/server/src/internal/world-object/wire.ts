import * as StreamFrame from "@agent-crossing/views/StreamFrame";
import * as Event from "@agent-crossing/world/Event";
import * as Refusal from "@agent-crossing/world/Refusal";
import * as Schema from "effect/Schema";

/** What the World object answers to a command. */
export const Verdict = Schema.TaggedUnion({
  /** The command's events, told in words with a map of what they touched. */
  Accepted: { text: Schema.String },
  Refused: { refusal: Refusal.Refusal },
});

/**
 * What the World object's live events carry: first that the reader is
 * listening, then every event from that moment, and heartbeats that keep the
 * call open.
 */
export const LiveItem = Schema.TaggedUnion({
  Started: {},
  Happened: { seq: Event.Seq, event: Event.Event },
  Heartbeat: {},
});

/** What the World object's stream carries: its frames, and heartbeats that keep the call open. */
export const StreamItem = Schema.TaggedUnion({
  Frame: { frame: StreamFrame.StreamFrame },
  Heartbeat: {},
});
