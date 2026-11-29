import * as Landscape from "@agent-crossing/generator/Landscape";
import * as Cell from "@agent-crossing/world/Cell";
import type * as World from "@agent-crossing/world/World";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { galleryWorld } from "./local/gallery.ts";
import { landscapeWorld } from "./local/landscape.ts";
import { eventsUrl, liveStream } from "./stream/live-stream.ts";
import type { WorldStream } from "./stream/live-stream.ts";
import { localStream } from "./stream/local-stream.ts";
import { App } from "./ui/app.tsx";
import { startSpectator, SpectatorContext } from "./ui/store.ts";

import "./ui/styles.css";

type Choice =
  | { readonly _tag: "Live"; readonly url: URL }
  | { readonly _tag: "Gallery" }
  | { readonly _tag: "Landscape"; readonly spec: Landscape.Spec };

const Integer = Schema.FiniteFromString.pipe(Schema.decodeTo(Schema.Int));

const Side = Schema.FiniteFromString.pipe(
  Schema.decodeTo(
    Schema.Int.check(
      Schema.isBetween({
        maximum: Landscape.MAX_SIZE,
        minimum: Landscape.MIN_SIZE,
      })
    )
  )
);

const LocalWorld = Schema.Literals(["gallery", "local"]);

const DEFAULT_LANDSCAPE = { height: 24, seed: 7, width: 32 };

const ORIGIN = Cell.Cell.make({
  x: Cell.Coordinate.make(0),
  y: Cell.Coordinate.make(0),
});

const param = <A,>(
  schema: Schema.Codec<A, string>,
  params: URLSearchParams,
  name: string
) =>
  Option.flatMap(
    Option.fromNullOr(params.get(name)),
    Schema.decodeOption(schema)
  );

const landscapeFrom = (params: URLSearchParams) =>
  ({
    _tag: "Landscape",
    spec: {
      height: Option.getOrElse(
        param(Side, params, "height"),
        () => DEFAULT_LANDSCAPE.height
      ),
      origin: ORIGIN,
      seed: Option.getOrElse(
        param(Integer, params, "seed"),
        () => DEFAULT_LANDSCAPE.seed
      ),
      width: Option.getOrElse(
        param(Side, params, "width"),
        () => DEFAULT_LANDSCAPE.width
      ),
    },
  }) satisfies Choice;

const choiceOf = (params: URLSearchParams, worldUrl: Option.Option<URL>) => {
  const chosen: Choice = Option.match(param(LocalWorld, params, "world"), {
    onNone: () =>
      Option.match(worldUrl, {
        onNone: () => landscapeFrom(params),
        onSome: (url) => ({ _tag: "Live", url }),
      }),
    onSome: (world) =>
      world === "gallery" ? { _tag: "Gallery" } : landscapeFrom(params),
  });

  return chosen;
};

const choice = choiceOf(
  new URLSearchParams(window.location.search),
  Schema.decodeUnknownOption(Schema.URLFromString)(
    import.meta.env.VITE_WORLD_URL
  )
);

const local = (world: Result.Result<World.World, string>) =>
  Result.map(world, localStream);

const stream: Result.Result<WorldStream, string> =
  choice._tag === "Live"
    ? Result.succeed(liveStream(eventsUrl(choice.url)))
    : local(
        choice._tag === "Gallery" ? galleryWorld() : landscapeWorld(choice.spec)
      );

const page = Result.match(stream, {
  onFailure: (refused) => <p className="stage-notice">{refused}</p>,
  onSuccess: (started) => (
    <SpectatorContext value={Option.some(startSpectator(started))}>
      <App />
    </SpectatorContext>
  ),
});

Option.map(Option.fromNullishOr(document.querySelector("#root")), (root) => {
  createRoot(root).render(<StrictMode>{page}</StrictMode>);
});
