import type * as Event from "@agent-crossing/world/Event";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";

import type * as Storage from "./storage.ts";

/** No resumed history replays more stored events than this; older ones are skipped. */
export const REPLAY_MAX = 500;

/**
 * Where a resumed history starts and the stored events it replays, from the
 * position the reader asked to resume after, the head, the stored events
 * after that position (newest {@link REPLAY_MAX} and one more, oldest first)
 * and the oldest time the reader still wants. Without a position, or with
 * one ahead of the head, it starts at the head; the second skips events, as
 * does the cap and the floor. Skipping, it starts just before the first event
 * it replays.
 */
export const start = ({
  after,
  floor,
  head,
  stored,
}: {
  readonly after: Option.Option<typeof Event.Seq.Type>;
  readonly floor: Option.Option<typeof Event.Timestamp.Type>;
  readonly head: typeof Event.Seq.Type;
  readonly stored: readonly Storage.Happened[];
}) => {
  if (Option.isNone(after) || after.value > head) {
    return {
      after: head,
      replay: Arr.empty<Storage.Happened>(),
      truncated: Option.isSome(after),
    };
  }

  const capped = Arr.takeRight(stored, REPLAY_MAX);

  const replay = Option.match(floor, {
    onNone: () => capped,
    onSome: (oldest) => Arr.dropWhile(capped, ({ event }) => event.at < oldest),
  });

  const truncated = replay.length < stored.length;

  return {
    after: truncated
      ? Option.match(Arr.head(replay), {
          onNone: () => head,
          onSome: ({ seq }) => seq - 1,
        })
      : after.value,
    replay,
    truncated,
  };
};
