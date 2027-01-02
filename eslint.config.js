import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

const SHARED_DOMAIN_TYPE_PATTERN =
  "/^(CartItem|Order|OrderItem|InventoryItem|NewInventoryItemInput|Category|MenuItems|PaymentDetails|PaymentDraft|ProductAdminRow)$/";

export default defineConfig([
  globalIgnores(["dist", "dev-dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/types/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `TSInterfaceDeclaration[id.name=${SHARED_DOMAIN_TYPE_PATTERN}]`,
          message:
            "Do not redeclare shared domain types locally. Import them from src/types instead.",
        },
        {
          selector: `TSTypeAliasDeclaration[id.name=${SHARED_DOMAIN_TYPE_PATTERN}]`,
          message:
            "Do not redeclare shared domain types locally. Import them from src/types instead.",
        },
      ],
    },
  },
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["*supabaseClient*", "@supabase/*"],
              message:
                "Do not import Supabase directly in UI components (src/components/). Put queries and mutations in src/hooks/ or src/services/.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: `TSInterfaceDeclaration[id.name=${SHARED_DOMAIN_TYPE_PATTERN}]`,
          message:
            "Do not redeclare shared domain types locally. Import them from src/types instead.",
        },
        {
          selector: `TSTypeAliasDeclaration[id.name=${SHARED_DOMAIN_TYPE_PATTERN}]`,
          message:
            "Do not redeclare shared domain types locally. Import them from src/types instead.",
        },
        {
          selector: "CallExpression[callee.name='useEffect']",
          message:
            "useEffect is banned in src/components/. Derive state during render, run actions in event handlers, mount modals conditionally to reset state, or move subscriptions/fetching into src/hooks/.",
        },
        {
          selector:
            "CallExpression[callee.object.name='React'][callee.property.name='useEffect']",
          message:
            "useEffect is banned in src/components/. Derive state during render, run actions in event handlers, mount modals conditionally to reset state, or move subscriptions/fetching into src/hooks/.",
        },
        {
          selector:
            "CallExpression[callee.name=/^(setTimeout|setInterval|requestAnimationFrame|requestIdleCallback)$/]",
          message:
            "Imperative timers are banned in src/components/. Use CSS transitions or useTimeout() from src/hooks/useBrowser.ts.",
        },
      ],
    },
  },
]);
