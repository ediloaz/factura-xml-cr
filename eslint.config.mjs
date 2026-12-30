import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const frameworkModules = ["react", "react-dom", "next"];
const frameworkFreeMessage =
  "The XML, domain and format layers must stay framework-free.";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  { rules: { "no-console": "error" } },
  {
    // Reading, modelling and formatting are pure TypeScript: no UI framework may leak into them.
    files: ["src/domain/**", "src/xml/**", "src/format/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: frameworkModules.map((name) => ({
            name,
            message: frameworkFreeMessage,
          })),
          patterns: [
            {
              group: frameworkModules.map((name) => `${name}/*`),
              message: frameworkFreeMessage,
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);
