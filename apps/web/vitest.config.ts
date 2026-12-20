import { existsSync } from "node:fs"

import { defineConfig } from "vitest/config"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // tsconfig.json leaves JSX for Next.js to compile, so Vitest must do it here.
  oxc: { jsx: { runtime: "automatic" } },
  // Test files share one test database with packages/shared.
  test: { fileParallelism: false },
})
