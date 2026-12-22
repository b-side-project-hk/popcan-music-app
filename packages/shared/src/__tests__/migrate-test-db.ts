import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { fileURLToPath } from "node:url"

// Vitest global setup: brings the test database up to the latest migration.
export async function setup() {
  const url = process.env.TEST_DATABASE_URL
  if (!url) throw new Error("TEST_DATABASE_URL is not set")
  if (url === process.env.DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL must not be the dev database")
  }

  const db = drizzle(url)
  await migrate(db, {
    migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)),
  })
  await db.$client.end()
}
