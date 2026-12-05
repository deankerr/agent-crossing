import * as Schema from "effect/Schema";

import { Where } from "../components/Where.ts";
import * as Cast from "../engine/Cast.ts";
import * as SimEffect from "../engine/SimEffect.ts";

/** Something is removed: it is no longer anywhere. */
export const Remove = SimEffect.make({
  data: () => Schema.Struct({}),
  name: "remove",
  roles: Schema.Struct({ target: Cast.role(Where.fields) }),
  run: (_world, { target }) => ({
    changes: [{ entity: target.id, remove: Where.name }],
    sends: [],
  }),
});
