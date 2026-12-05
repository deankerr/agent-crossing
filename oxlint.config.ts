import { effectNative, strict } from "@effect/tsgo/oxlint-presets";
import * as Record from "effect/Record";
import { defineConfig } from "oxlint";
import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import landmines from "ultracite/oxlint/landmines";
import react from "ultracite/oxlint/react";
import vitest from "ultracite/oxlint/vitest";

type Rules = NonNullable<OxlintConfig["rules"]>;

const effectNativeAsErrors = defineConfig({
  ...effectNative,
  rules: Record.map(effectNative.rules ?? {}, () => "error" as const),
});

const effectGenerators = {
  "func-names": ["error", "always", { generators: "never" }],
  "typescript/consistent-return": "off",
} satisfies Rules;

const effectDualApisNamedLikeArrayMethods = {
  "unicorn/no-array-for-each": "off",
  "unicorn/no-array-method-this-argument": "off",
  "unicorn/require-array-join-separator": "off",
} satisfies Rules;

const effectDeclarations = {
  "max-classes-per-file": "off",
  "no-redeclare": "off",
  "typescript/no-invalid-void-type": "off",
  "unicorn/throw-new-error": "off",
} satisfies Rules;

const effectPromiseBoundaries = {
  "typescript/promise-function-async": "off",
} satisfies Rules;

const effectVitestTests = {
  "vitest/no-standalone-expect": [
    "error",
    { additionalTestBlockFunctions: ["it.effect"] },
  ],
} satisfies Rules;

const noInternals = {
  message:
    "Only the modules a package lists in its exports are public; internal/ is for the package itself.",
  regex: "^@agent-crossing/[^/]+/internal/",
};

export default defineConfig({
  env: core.env,
  extends: [core, vitest, landmines, antiSlop, strict, effectNativeAsErrors],
  ignorePatterns: [...core.ignorePatterns, ".agents/**", ".claude/**"],
  jsPlugins: [...landmines.jsPlugins],
  options: {
    reportUnusedDisableDirectives: "error",
    typeAware: true,
    typeCheck: true,
  },
  overrides: [
    {
      files: ["packages/prototype/**"],
      rules: { "landmines-style/no-comments": "off" },
    },
    {
      files: ["packages/web/**"],
      plugins: react.plugins,
      rules: react.rules,
    },
    {
      files: ["packages/server/**", "packages/web/**"],
      rules: {
        "no-restricted-imports": ["error", { patterns: [noInternals] }],
      },
    },
    {
      files: ["packages/web/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              noInternals,
              {
                message:
                  "web reads world, views, prefabs, the generator's Landscape, and the mcp-events client to follow the world over MCP; it never reads the server or pi packages.",
                regex: "^@agent-crossing/(server|pi)(/|$)",
              },
            ],
          },
        ],
      },
    },
    {
      files: [
        "packages/server/src/WorldObject.ts",
        "packages/server/src/internal/world-object/**",
      ],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              noInternals,
              {
                message:
                  "The World object reads only the world package and answers in data, never in words; McpServer, CharacterServer, Arrived, Happened and Api read it, never the other way.",
                regex:
                  "(^|/)(McpServer|CharacterServer|Arrived|Happened|Api)(\\.ts)?$|/internal/(mcp|api|arrived)/|^\\.\\./(mcp|api|arrived)/|^@agent-crossing/views(/|$)",
              },
            ],
          },
        ],
      },
    },
    {
      files: [
        "packages/definitions/src/*.ts",
        "packages/generator/src/*.ts",
        "packages/mcp-events/src/*.ts",
        "packages/prefabs/src/*.ts",
        "packages/prototype/src/*.ts",
        "packages/prototype/src/actions/*.ts",
        "packages/prototype/src/causes/*.ts",
        "packages/prototype/src/effects/*.ts",
        "packages/prototype/src/components/*.ts",
        "packages/prototype/src/engine/*.ts",
        "packages/prototype/src/primitives/*.ts",
        "packages/server/src/*.ts",
        "packages/views/src/*.ts",
        "packages/world/src/*.ts",
      ],
      rules: { "unicorn/filename-case": ["error", { case: "pascalCase" }] },
    },
    {
      files: ["packages/definitions/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                message:
                  "The definitions package reads no other package; prefabs, world, views, generator, server and web read definitions, never the other way.",
                regex: "^@agent-crossing/",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/prefabs/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              noInternals,
              {
                message:
                  "The prefabs package reads only definitions; world, views, generator and server read prefabs, never the other way.",
                regex:
                  "^@agent-crossing/(generator|mcp-events|pi|prefabs|server|views|web|world)(/|$)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/mcp-events/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                message:
                  "The mcp-events package is the Events extension alone and reads none of our packages; server and web read it, never the other way.",
                regex: "^@agent-crossing/",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/world/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                message:
                  "The world package reads only definitions and prefabs; generator, views, server and web read world, never the other way.",
                regex: "^@agent-crossing/(generator|server|views|web)(/|$)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/generator/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              noInternals,
              {
                message:
                  "The generator reads only definitions, prefabs and world, and reaches the live world over MCP like any other caller.",
                regex: "^@agent-crossing/(server|views|web)(/|$)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/views/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              noInternals,
              {
                message:
                  "The views package reads only definitions, prefabs and world; server and web read views, never the other way.",
                regex: "^@agent-crossing/(server|web)(/|$)",
              },
              {
                message:
                  "The views package is read by web, so it imports nothing from Alchemy, Rivet or Cloudflare.",
                regex: "alchemy|rivet|cloudflare",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["**/*.test.ts"],
      plugins: ["vitest"],
      rules: effectVitestTests,
    },
  ],
  rules: {
    ...effectGenerators,
    ...effectDualApisNamedLikeArrayMethods,
    ...effectDeclarations,
    ...effectPromiseBoundaries,
  },
});
