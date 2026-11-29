import type * as Duration from "effect/Duration";
import type * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import type * as Stream from "effect/Stream";

/** Where a subscriber asked to start: after a cursor, and no older than `maxAgeMs`, each if given. */
export interface From {
  readonly cursor: Option.Option<string>;
  readonly maxAgeMs: Option.Option<number>;
}

/** Delivery has started at `cursor`; `truncated` when events the subscriber asked for were skipped. */
export interface Started {
  readonly _tag: "Started";
  readonly cursor: string;
  readonly truncated: boolean;
}

/** An event happened: its payload, its id, when it happened in ISO 8601, and the cursor after it. */
export interface Happened<P> {
  readonly _tag: "Happened";
  readonly cursor: string;
  readonly eventId: string;
  readonly timestamp: string;
  readonly payload: P;
}

/** Nothing to deliver; the stream is alive and has reached `cursor`. */
export interface Heartbeat {
  readonly _tag: "Heartbeat";
  readonly cursor: string;
}

/** What an event type's stream gives, first `Started`, for the protocol to wrap in its messages. */
export type Item<P> = Started | Happened<P> | Heartbeat;

/** Delivery has started. */
export const started = (fields: Omit<Started, "_tag">) =>
  ({ _tag: "Started", ...fields }) satisfies Started;

/** An event happened. */
export const happened = <P>(fields: Omit<Happened<P>, "_tag">) =>
  ({ _tag: "Happened", ...fields }) satisfies Happened<P>;

/** The stream is alive. */
export const heartbeat = (fields: Omit<Heartbeat, "_tag">) =>
  ({ _tag: "Heartbeat", ...fields }) satisfies Heartbeat;

/**
 * One event type, as {@link make} gives it: listed by `events/list`, and
 * opened by `events/stream` with arguments not yet decoded.
 */
export interface EventType {
  readonly name: string;
  readonly description: string;
  readonly arguments: Schema.Codec<unknown, unknown>;
  readonly payload: Schema.Codec<unknown, unknown>;
  readonly heartbeat: Duration.Duration;
  readonly subscribe: (
    given: Schema.Json,
    from: From
  ) => Result.Result<Stream.Stream<Item<unknown>, unknown>, Schema.SchemaError>;
}

/**
 * An event type a subscriber can ask for by `name`, with `arguments`. Its
 * `stream` sends a heartbeat at least every `heartbeat`, which the stream's
 * first message tells the subscriber.
 */
export const make = <A, P>(options: {
  readonly name: string;
  readonly description: string;
  readonly arguments: Schema.Codec<A, unknown>;
  readonly payload: Schema.Codec<P, unknown>;
  readonly heartbeat: Duration.Duration;
  readonly stream: (asked: A, from: From) => Stream.Stream<Item<P>, unknown>;
}) => {
  const decode = Schema.decodeUnknownResult(options.arguments);

  const type: EventType = {
    arguments: options.arguments,
    description: options.description,
    heartbeat: options.heartbeat,
    name: options.name,
    payload: options.payload,
    subscribe: (given, from) =>
      Result.map(decode(given), (asked) => options.stream(asked, from)),
  };

  return type;
};
