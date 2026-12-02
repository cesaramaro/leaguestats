import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import betterTailwind from "eslint-plugin-better-tailwindcss";
import prettier from "eslint-config-prettier/flat";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Type-aware rules: the strictest presets typescript-eslint ships.
  {
    files: ["**/*.{ts,tsx,mts}"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      // Contradicts no-non-null-assertion (from the strict preset), which wins: no `!`.
      "@typescript-eslint/non-nullable-type-assertion-style": "off",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // Lets a module augmentation add members through `extends`.
      "@typescript-eslint/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "all" },
      ],
    },
  },

  // Plain JS config files aren't in the TS project.
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },

  // Language-level rules for everything.
  {
    rules: {
      eqeqeq: ["error", "always"],
      curly: ["error", "all"],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-param-reassign": "error",
      "no-implicit-coercion": "error",
      "prefer-const": "error",
      "object-shorthand": "error",
      "react/jsx-no-useless-fragment": ["error", { allowExpressions: true }],
      "react/self-closing-comp": "error",
    },
  },

  // Naming: kebab-case files (components keep PascalCase names in code) and arrow-function components.
  {
    plugins: { unicorn },
    rules: {
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      "react/function-component-definition": [
        "error",
        { namedComponents: "arrow-function", unnamedComponents: "arrow-function" },
      ],
    },
  },

  // Tailwind classes come from the design system: the spacing scale (N × 4px) and the theme's tokens.
  // Bracket values are for one-off compositions (grid templates, gradients), never plain lengths.
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "better-tailwindcss": betterTailwind },
    settings: {
      "better-tailwindcss": {
        entryPoint: "src/app/globals.css",
        rootFontSize: 16,
        // Class strings kept in constants are named *_CLASSES, so they're linted like className.
        selectors: {
          extends: [
            { kind: "variable", name: "^[A-Z0-9_]*_CLASSES$", match: [{ type: "strings" }, { type: "objectValues" }] },
          ],
        },
      },
    },
    rules: {
      "better-tailwindcss/enforce-canonical-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
      "better-tailwindcss/no-deprecated-classes": "error",
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-unknown-classes": "error",
      "better-tailwindcss/no-unnecessary-whitespace": "error",
      "better-tailwindcss/no-restricted-classes": [
        "error",
        {
          restrict: [
            {
              pattern: String.raw`^(?:[^:\s]+:)*-?[a-z-]+-\[-?[\d.]+(?:px|rem)\](?:\/\S+)?$`,
              message: "$0 is a raw length: use the spacing scale (N × 4px) or a theme token.",
            },
            {
              // Whole steps keep the 4px grid; only the small half steps (2, 6, 10, 14px) are allowed.
              pattern: String.raw`^(?:[^:\s]+:)*-?[a-z-]+-(?!(?:0|1|2|3)\.5$)\d+\.\d+$`,
              message: "$0 is off the 4px grid: use a whole step.",
            },
            {
              pattern: String.raw`^(?:[^:\s]+:)*-?(?:tracking|leading)-\[-?[\d.]+(?:em)?\]$`,
              message: "$0 is a one-off: use the type scale's text-* token, or a tracking-* or leading-* token.",
            },
            {
              pattern: String.raw`^(?:[^:\s]+:)*font-\[\d+\]$`,
              message: "$0 is a raw weight: use a font-* weight token.",
            },
            {
              pattern: String.raw`^(?:[^:\s]+:)*shadow-\[(?:inset_)?0_0_0_[^\]]+\]$`,
              message: "$0 is a ring: use ring-* or inset-ring-* with a color token.",
            },
          ],
        },
      ],
    },
  },

  // Formatting is Prettier's job; turn off rules that would fight it. Keeps `curly`.
  prettier,
  { rules: { curly: ["error", "all"] } },

  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);

export default eslintConfig;
