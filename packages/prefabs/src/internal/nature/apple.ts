import * as Prefab from "@agent-crossing/definitions/Prefab";

export const Apple = Prefab.make("apple", {
  label: { glyph: "a", noun: "apple" },
  layer: "object",
  model: {
    parts: [
      {
        name: "fruit",
        shade: "red",
        forms: [{ solid: { ball: [0.1, 1] }, at: [0, 0.1, 0] }],
      },
      {
        name: "stem",
        shade: "bark",
        forms: [
          { solid: { cylinder: [0.01, 0.01, 0.06, 4] }, at: [0, 0.22, 0] },
        ],
      },
    ],
    pose: "nature",
  },
});
