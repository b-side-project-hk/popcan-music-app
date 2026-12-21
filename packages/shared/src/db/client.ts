import { drizzle } from "drizzle-orm/node-postgres"

import * as schema from "@workspace/shared/db/schema"

let db: ReturnType<typeof createDb> | undefined

function createDb() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL is not set")
  return drizzle(url, { schema })
}

// Connects on first use, so a build without a database still passes.
export function getDb() {
  db ??= createDb()
  return db
}

export type Db = ReturnType<typeof getDb>
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]
