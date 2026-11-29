import * as Schema from "effect/Schema";

/** Epoch milliseconds, always passed in, never read from a clock. */
export const Timestamp = Schema.Int;
