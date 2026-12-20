import { existsSync } from "node:fs"

import { defineConfig } from "vitest/config"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

export default defineConfig({
  test: {
    globalSetup: ["./src/__tests__/migrate-test-db.ts"],
    // Every test file shares one test database.
    fileParallelism: false,
  },
})
