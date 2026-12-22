import { existsSync } from "node:fs"

import { defineConfig } from "vitest/config"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // tsconfig.json leaves JSX for Next.js to compile, so Vitest must do it here.
  oxc: { jsx: { runtime: "automatic" } },
  // Test files share one test database with packages/shared.
  test: {
    // Endpoints and pages read DATABASE_URL, so point it at the test database.
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? "" },
    globalSetup: ["../../packages/shared/src/__tests__/migrate-test-db.ts"],
    fileParallelism: false,
  },
})
