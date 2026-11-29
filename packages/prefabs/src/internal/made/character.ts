import * as Prefab from "@agent-crossing/definitions/Prefab";

export const Character = Prefab.make("character", {
  label: { glyph: "@", noun: "character" },
  habitat: ["land"],
  character: true,
  model: {
    parts: [
      {
        name: "body",
        shade: "blue",
        forms: [
          { solid: { cylinder: [0.16, 0.22, 0.5, 8] }, at: [0, 0.25, 0] },
        ],
      },
      {
        name: "head",
        shade: "cream",
        forms: [{ solid: { ball: [0.17, 1] }, at: [0, 0.66, 0] }],
      },
    ],
    pose: "facing",
  },
});
