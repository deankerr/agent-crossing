import * as View from "@agent-crossing/views/View";
import * as Command from "@agent-crossing/world/Command";
import * as Entity from "@agent-crossing/world/Entity";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import type * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";

import { LiveItem, StreamItem, Verdict } from "./internal/world-object/wire.ts";
import WorldObject, { WORLD_NAME } from "./WorldObject.ts";

const decodeVerdict = Schema.decodeUnknownEffect(Verdict);
const decodeStreamItem = Schema.decodeUnknownEffect(StreamItem);
const decodeLiveItem = Schema.decodeUnknownEffect(LiveItem);

const decodeFound = Schema.decodeUnknownEffect(
  Schema.OptionFromNullOr(Entity.Entity)
);

const decodeText = Schema.decodeUnknownEffect(Schema.String);

const encodeCommand = Schema.encodeEffect(Command.Command);
const encodeView = Schema.encodeEffect(View.View);
const encodeId = Schema.encodeEffect(Entity.Id);

/** The World object as typed calls: decoded values in and out, for the one world every caller shares. */
export class WorldClient extends Context.Service<
  WorldClient,
  {
    readonly act: (
      command: typeof Command.Command.Type
    ) => Effect.Effect<typeof Verdict.Type>;
    /** The view in words. */
    readonly view: (view: typeof View.View.Type) => Effect.Effect<string>;
    /** The world's stream, opened afresh by each run. */
    readonly follow: Stream.Stream<typeof StreamItem.Type>;
    /** The world's events from the moment it starts, opened afresh by each run. */
    readonly live: Stream.Stream<typeof LiveItem.Type>;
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
      follow: Stream.suspend(() =>
        world.follow().pipe(
          Stream.mapEffect((item) => Effect.orDie(decodeStreamItem(item))),
          Stream.provideContext(runtime)
        )
      ),
      entity: (id) =>
        decoded(
          encodeId(id).pipe(
            Effect.flatMap((encoded) => world.entity(encoded)),
            Effect.flatMap(decodeFound)
          )
        ),
      live: Stream.suspend(() =>
        world.live().pipe(
          Stream.mapEffect((item) => Effect.orDie(decodeLiveItem(item))),
          Stream.provideContext(runtime)
        )
      ),
      view: (view) =>
        decoded(
          encodeView(view).pipe(
            Effect.flatMap((encoded) => world.view(encoded)),
            Effect.flatMap(decodeText)
          )
        ),
    };
  }),
}) {
  static readonly layer = Layer.effect(this, this.make);
}
