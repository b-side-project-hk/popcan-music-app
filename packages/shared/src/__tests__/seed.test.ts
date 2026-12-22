import { spawnSync } from "node:child_process"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { afterEach, beforeEach, describe, expect, test } from "vitest"

const SEED = fileURLToPath(
  new URL("../../../../scripts/seed.mts", import.meta.url)
)
const LOCAL_URL = "postgres://postgres:postgres@localhost:5434/popcan"

// A copy of the script in an empty folder has no dump and no running database.
let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "seed-"))
  mkdirSync(join(folder, "scripts"))
  copyFileSync(SEED, join(folder, "scripts/seed.mts"))
})

afterEach(() => {
  rmSync(folder, { recursive: true, force: true })
})

function runSeed(databaseUrl: string) {
  return spawnSync(process.execPath, [join(folder, "scripts/seed.mts")], {
    encoding: "utf8",
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
}

describe("db:seed stops with a clear message", () => {
  test.each(["", "postgres://postgres:postgres@db.example.com:5434/popcan"])(
    "when DATABASE_URL is '%s'",
    (databaseUrl) => {
      const result = runSeed(databaseUrl)

      expect(result.status).toBe(1)
      expect(result.stderr).toContain("point to localhost")
    }
  )

  test("when the dump is missing", () => {
    const result = runSeed(LOCAL_URL)

    expect(result.status).toBe(1)
    expect(result.stderr).toContain("The dump is missing")
  })

  test("when the database is not running", () => {
    mkdirSync(join(folder, "mock_data"))
    writeFileSync(join(folder, "mock_data/no_embeddings.dump"), "")
    writeFileSync(
      join(folder, "docker-compose.yml"),
      "services:\n  db:\n    image: postgres:18\n"
    )

    const result = runSeed(LOCAL_URL)

    expect(result.status).toBe(1)
    expect(result.stderr).toContain("The database is not running")
  })
})
