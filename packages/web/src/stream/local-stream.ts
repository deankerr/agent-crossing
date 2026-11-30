import type * as World from "@agent-crossing/world/World";

import type { WorldStream } from "./live-stream.ts";

/** A still world kept in the page: handed over once, and nothing after. */
export const localStream = (world: World.World) => {
  const stream: WorldStream = (listener) => {
    listener.onConnection("local");
    listener.onWorld(world, 0);
  };

  return stream;
};
