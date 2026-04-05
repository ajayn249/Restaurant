import baseConfig from "./index.js"

/** @type {import("typescript-eslint").Config} */
export default [
  ...baseConfig,
  {
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
]
