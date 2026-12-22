import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/setup.mjs",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: { baseURL: "http://localhost:3100" },
  webServer: {
    command: "pnpm --filter web dev --port 3100 2>&1 | tee e2e/.server.log",
    url: "http://localhost:3100/sign-in",
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
