import * as StreamFrame from "@agent-crossing/views/StreamFrame";
import type * as World from "@agent-crossing/world/World";

import type { WorldStream } from "./live-stream.ts";

/** A still world kept in the page: its opening frames, and nothing after. */
export const localStream = (world: World.World) => {
  const stream: WorldStream = (listener) => {
    listener.onConnection("local");

    for (const frame of StreamFrame.opening(world, 0)) {
      listener.onFrame(frame);
    }
  };

  return stream;
};
