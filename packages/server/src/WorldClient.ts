import * as Command from "@agent-crossing/world/Command";
import * as Entity from "@agent-crossing/world/Entity";
import * as Event from "@agent-crossing/world/Event";
import * as Region from "@agent-crossing/world/Region";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import type * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";

import {
  FollowItem,
  Latest,
  Seen,
  Verdict,
} from "./internal/world-object/wire.ts";
import WorldObject, { WORLD_NAME } from "./WorldObject.ts";

const decodeVerdict = Schema.decodeUnknownEffect(Verdict);
const decodeFollowItem = Schema.decodeUnknownEffect(FollowItem);
const decodeSeen = Schema.decodeUnknownEffect(Seen);
const decodeLatest = Schema.decodeUnknownEffect(Latest);

const decodeFound = Schema.decodeUnknownEffect(
  Schema.OptionFromNullOr(Entity.Entity)
);

const encodeCommand = Schema.encodeEffect(Command.Command);

const encodeRegion = Schema.encodeEffect(
  Schema.OptionFromNullOr(Region.Region)
);

const encodeId = Schema.encodeEffect(Entity.Id);
const encodeAfter = Schema.encodeEffect(Schema.OptionFromNullOr(Event.Seq));

/** The World object as typed calls: decoded values in and out, for the one world every caller shares. */
export class WorldClient extends Context.Service<
  WorldClient,
  {
    readonly act: (
      command: typeof Command.Command.Type
    ) => Effect.Effect<typeof Verdict.Type>;
    /**
     * The world's events after the one with this sequence number, or from
     * now when none is given, opened afresh by each run.
     */
    readonly follow: (
      after: Option.Option<typeof Event.Seq.Type>
    ) => Stream.Stream<typeof FollowItem.Type>;
    /**
     * The entities in the region at this moment, or in the whole world when
     * none is given, as they are stored, with the moment and the sequence
     * number of the last event they include.
     */
    readonly entities: (
      region: Option.Option<typeof Region.Region.Type>
    ) => Effect.Effect<typeof Seen.Type>;
    /** The latest `count` events, oldest first, and the sequence number of the last. */
    readonly events: (count: number) => Effect.Effect<typeof Latest.Type>;
    /** The entity with this id, if there is one. */
    readonly entity: (
      id: typeof Entity.Id.Type
    ) => Effect.Effect<Option.Option<typeof Entity.Entity.Type>>;
  }
>()("agent-crossing/WorldClient", {
  make: Effect.gen(function* () {
    const worlds = yield* WorldObject;
    const world = worlds.getByName(WORLD_NAME);
    const runtime = yield* Effect.context();

    const decoded = <A, E, R>(answer: Effect.Effect<A, E, R>) =>
      answer.pipe(Effect.provideContext(runtime), Effect.orDie);

    return {
      act: (command) =>
        decoded(
          encodeCommand(command).pipe(
            Effect.flatMap((encoded) => world.act(encoded)),
            Effect.flatMap(decodeVerdict)
          )
        ),
      entities: (region) =>
        decoded(
          encodeRegion(region).pipe(
            Effect.flatMap((encoded) => world.entities(encoded)),
            Effect.flatMap(decodeSeen)
          )
        ),
      events: (count) =>
        decoded(
          Effect.suspend(() => world.events(count)).pipe(
            Effect.flatMap(decodeLatest)
          )
        ),
      follow: (after) =>
        Stream.unwrap(
          Effect.map(encodeAfter(after), (encoded) => world.follow(encoded))
        ).pipe(
          Stream.mapEffect((item) => Effect.orDie(decodeFollowItem(item))),
          Stream.provideContext(runtime),
          Stream.orDie
        ),
      entity: (id) =>
        decoded(
          encodeId(id).pipe(
            Effect.flatMap((encoded) => world.entity(encoded)),
            Effect.flatMap(decodeFound)
          )
        ),
    };
  }),
}) {
  static readonly layer = Layer.effect(this, this.make);
}
