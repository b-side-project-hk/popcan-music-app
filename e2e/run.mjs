import { createRequire } from "node:module"
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"

if (existsSync(".env")) process.loadEnvFile(".env")
const testUrl = new URL(process.env.TEST_DATABASE_URL ?? "")
if (!["localhost", "127.0.0.1"].includes(testUrl.hostname)) {
  throw new Error("TEST_DATABASE_URL must point to a local database")
}
testUrl.pathname = "/popcan_e2e"
if (URL.parse(process.env.DATABASE_URL ?? "")?.pathname === testUrl.pathname) {
  throw new Error("The browser test database must not be the dev database")
}

const run = (command, args, env = process.env) => {
  const result = spawnSync(command, args, { stdio: "inherit", env })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
run("docker", ["compose", "up", "-d", "--wait"])
const require = createRequire(
  new URL("../packages/shared/package.json", import.meta.url)
)
const { Client } = require("pg")
const adminUrl = new URL(testUrl)
adminUrl.pathname = "/postgres"
const client = new Client({ connectionString: adminUrl.href })
await client.connect()
try {
  const result = await client.query(
    "select 1 from pg_database where datname = $1",
    ["popcan_e2e"]
  )
  if (!result.rowCount) await client.query("create database popcan_e2e")
} finally {
  await client.end()
}
const env = {
  ...process.env,
  DATABASE_URL: testUrl.href,
  E2E_DATABASE_URL: testUrl.href,
  RESEND_API_KEY: "",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  R2_ACCOUNT_ID: "",
  R2_ACCESS_KEY_ID: "",
  R2_SECRET_ACCESS_KEY: "",
  R2_BUCKET: "",
  R2_PUBLIC_URL: "",
  BETTER_AUTH_URL: "http://localhost:3100",
}
run("pnpm", ["--filter", "@workspace/shared", "db:migrate"], env)
run("pnpm", ["exec", "playwright", "test", ...process.argv.slice(2)], env)
