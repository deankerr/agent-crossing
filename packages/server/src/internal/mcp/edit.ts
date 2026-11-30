import * as ReplyView from "@agent-crossing/views/ReplyView";
import type * as Command from "@agent-crossing/world/Command";
import * as Arr from "effect/Array";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import type * as Result from "effect/Result";

import * as WorldClient from "../../WorldClient.ts";
import { refusalText } from "./refusal.ts";
import { parsed, refused } from "./tool.ts";
import { viewing } from "./view.ts";

/** The sentence that ends every edit tool's description. */
export const AFTER_EDIT =
  "The result says what happened and shows a map of the affected area.";

/**
 * The common path of every edit tool: the parsed command is acted on, and
 * its events told in words with the view of what they touched, read from the
 * world after them, beside their sequence numbers; or its refusal told in
 * words.
 */
export const editing = Effect.map(
  Effect.all({ view: viewing, world: WorldClient.WorldClient }),
  ({ view, world }) =>
    (command: Result.Result<typeof Command.Command.Type, string>) =>
      Effect.gen(function* () {
        const verdict = yield* world.act(yield* parsed(command));

        if (verdict._tag === "Refused") {
          return yield* refused(`Refused: ${refusalText(verdict.refusal)}`);
        }

        const events = Arr.map(verdict.events, ({ event }) => event);

        const shown = yield* Effect.transposeOption(
          Option.map(ReplyView.view(events), view)
        );

        return {
          events: Arr.map(verdict.events, ({ seq }) => seq),
          text: ReplyView.text(events, shown),
        };
      })
);
