import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // tsconfig.json leaves JSX for Next.js to compile, so Vitest must do it here.
  oxc: { jsx: { runtime: "automatic" } },
})
