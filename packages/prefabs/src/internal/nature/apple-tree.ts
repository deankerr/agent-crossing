import * as Prefab from "@agent-crossing/definitions/Prefab";
import * as Arr from "effect/Array";

import { Apple } from "./apple.ts";

const FRUIT = [
  [0.36, 0.95, 0.2],
  [-0.3, 1.05, 0.28],
  [0.05, 0.9, -0.42],
] as const;

export const AppleTree = Prefab.make("apple-tree", {
  label: { glyph: "P", noun: "apple tree" },
  layer: "object",
  obstacle: true,
  bears: { prefab: Apple.name, count: 3, regrowMs: 60_000 },
  model: {
    parts: [
      {
        name: "trunk",
        shade: "bark",
        forms: [{ solid: { cylinder: [0.08, 0.12, 0.6, 6] }, at: [0, 0.3, 0] }],
      },
      {
        name: "crown",
        shade: "leaf",
        forms: [
          { solid: { ball: [0.45, 1] }, at: [0, 1, 0] },
          { solid: { ball: [0.3, 1] }, at: [0.18, 1.2, 0.12], tone: 1.12 },
          { solid: { ball: [0.3, 1] }, at: [-0.2, 1.15, -0.12], tone: 0.85 },
        ],
      },
      {
        name: "fruit",
        shade: "red",
        forms: Arr.map(FRUIT, (at) => ({ solid: { ball: [0.08, 1] }, at })),
      },
    ],
    pose: "nature",
  },
});
