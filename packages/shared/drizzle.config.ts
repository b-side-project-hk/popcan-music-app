import { existsSync } from "node:fs"

import { defineConfig } from "drizzle-kit"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["public", "curated", "raw"],
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
})
