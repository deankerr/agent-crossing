import * as View from "@agent-crossing/views/View";
import * as Command from "@agent-crossing/world/Command";
import type * as Entity from "@agent-crossing/world/Entity";
import * as Walk from "@agent-crossing/world/Walk";
import * as Toolkit from "effect/ai/Toolkit";
import * as Arr from "effect/Array";
import * as Effect from "effect/Effect";
import * as Record from "effect/Record";

import { commandOf, hints } from "./command-tools.ts";
import { editing } from "./edit.ts";
import type { Arguments } from "./tool.ts";
import { asTool, editTool, parsed, queryTool, textContent } from "./tool.ts";
import { viewOf } from "./view-tools.ts";
import { viewing } from "./view.ts";

type Bound<Member> = Member extends {
  readonly fields: infer Fields;
}
  ? {
      readonly bound: Exclude<keyof Fields, "_tag"> & string;
      readonly description: string;
      readonly of: Member;
    }
  : never;

const views = {
  look: {
    bound: "character",
    description:
      "What you see around you now: where you are, and whether you are walking, and a map of the cells up to 3 away in each direction, with you drawn as @, every entity where it is at this moment, other characters listed by name and id, and each entity in sight that bears something, such as a fruit tree, with its id and whether what it bears has grown.",
    of: View.Look,
  },
} satisfies Record<string, Bound<(typeof View.View.members)[number]>>;

const commands = {
  walk_to: {
    bound: "entity",
    description: `Starts walking to a cell by the shortest path, one step of ${Walk.STEP_MS} ms to a cell north, south, east or west, around obstacles and through places you may be. A walk begins from where you are now, even partway through another walk, which it replaces. The result says how long the walk takes; refused if no path leads there.`,
    of: Command.WalkEntity,
  },
  shake: {
    bound: "by",
    description:
      "Shakes an entity that bears something, such as a fruit tree, given by its id: look lists each in sight with its id. It must be on your own cell or one of the four beside it, north, south, east or west. If what it bears has grown, it all falls into the cells around it, and whatever finds no room is lost; it then grows back over time. Shaking it before then is allowed, and nothing falls. The result says what fell and where.",
    of: Command.ShakeEntity,
  },
} satisfies Record<string, Bound<(typeof Command.Command.members)[number]>>;

const toolkit = Toolkit.merge(
  Toolkit.make(
    ...Arr.map(Record.toEntries(views), ([name, { bound, description, of }]) =>
      queryTool(name, { description, parameters: asTool(of, bound).parameters })
    )
  ),
  Toolkit.make(
    ...Arr.map(
      Record.toEntries(commands),
      ([name, { bound, description, of }]) =>
        editTool(
          name,
          { description, parameters: asTool(of, bound).parameters },
          hints[of.fields._tag.schema.literal]
        )
    )
  )
);

const handlers = (character: typeof Entity.Id.Type) =>
  Effect.gen(function* () {
    const view = yield* viewing;
    const edit = yield* editing;

    return {
      ...Record.map(
        views,
        ({ bound, of }) =>
          (asked: typeof Arguments.Type) =>
            Effect.flatMap(
              parsed(viewOf(of, { ...asked, [bound]: character })),
              view
            )
      ),
      ...Record.map(
        commands,
        ({ bound, of }) =>
          (asked: typeof Arguments.Type) =>
            edit(commandOf(of, { ...asked, [bound]: character }))
      ),
    };
  });

/**
 * The tools of one character, each a view or a command with one field
 * filled in by the character the endpoint is for: named for its entry,
 * taking the member's other fields, and described to the character.
 */
export const CharacterTools = {
  content: Record.map(views, () => textContent),
  handlers,
  toolkit,
};
