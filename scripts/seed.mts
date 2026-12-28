// Fills the dev database from data and mock_data. Run it with `pnpm db:seed`.
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, rmSync, symlinkSync } from "node:fs"
import { join, relative } from "node:path"

const DUMP = "data/app_data.dump"
const IMAGES = "mock_data/article_images"
const PUBLIC = "apps/web/public"
const IMAGE_FOLDER = "mock-images"
const NEW_SONG_COUNT = 20
// Small enough that all new songs stay inside the last 7 days for a while.
const NEW_SONG_GAP_HOURS = 6
const DEMO_EMAIL = "demo1@example.com"
const DEMO_PASSWORD = "popcan demo password"

const root = join(import.meta.dirname, "..")

function compose(args: string[], input?: string): string {
  return execFileSync("docker", ["compose", ...args], {
    cwd: root,
    encoding: "utf8",
    input,
    stdio: "pipe",
  })
}

// Runs a Postgres program inside the database container.
function runInDb(args: string[], input?: string): string {
  return compose(["exec", "-T", "db", ...args], input)
}

function readDatabaseUrl(): URL {
  const url = URL.parse(process.env.DATABASE_URL ?? "")
  if (url?.hostname !== "localhost") {
    throw new Error("DATABASE_URL must be set and point to localhost.")
  }
  return url
}

function checkDatabase(url: URL): void {
  let address: string
  try {
    address = compose(["port", "db", "5432"]).trim()
  } catch (error) {
    throw new Error(
      "The database is not running. Start it with `docker compose up -d --wait`.",
      { cause: error }
    )
  }
  if (!address.endsWith(`:${url.port || "5432"}`)) {
    throw new Error(
      `DATABASE_URL does not use the port of the database in docker-compose.yml (${address}).`
    )
  }
  try {
    runInDb(["test", "-f", `/${DUMP}`])
  } catch (error) {
    throw new Error(
      "The database container cannot see data. Run `docker compose up -d --wait` again.",
      { cause: error }
    )
  }
}

// Runs psql on the dev database.
function runSql(
  url: URL,
  input: string,
  variables: Record<string, string | number> = {}
): string {
  return runInDb(
    [
      "psql",
      "--quiet",
      "--tuples-only",
      "--no-align",
      "--set=ON_ERROR_STOP=1",
      ...Object.entries(variables).map(
        ([name, value]) => `--set=${name}=${value}`
      ),
      "-U",
      decodeURIComponent(url.username),
      "-d",
      url.pathname.slice(1),
    ],
    input
  )
}

function readSql(file: string): string {
  return readFileSync(join(import.meta.dirname, file), "utf8")
}

// The dump holds only data, so it goes into empty tables.
function restoreDump(url: URL): void {
  if (runSql(url, "SELECT count(*) FROM curated.songs").trim() !== "0") {
    console.log(
      "The songs are already there. To start over, run `pnpm reseed`."
    )
    return
  }
  runInDb([
    "pg_restore",
    "--exit-on-error",
    "--single-transaction",
    "--data-only",
    "-U",
    decodeURIComponent(url.username),
    "-d",
    url.pathname.slice(1),
    `/${DUMP}`,
  ])
}

async function addDemoMembers(url: URL): Promise<void> {
  // Loaded here, so the checks above can stop before it is needed.
  const { hashPassword } = await import(
    join(root, "packages/shared/src/auth/password.ts")
  )
  runSql(url, readSql("seed-demo.sql"), {
    password_hash: await hashPassword(DEMO_PASSWORD),
  })
}

function linkImages(): void {
  const link = join(root, PUBLIC, IMAGE_FOLDER)
  // Replaced, because an old link can point to a folder that is gone.
  rmSync(link, { force: true })
  symlinkSync(relative(join(root, PUBLIC), join(root, IMAGES)), link)
}

try {
  const url = readDatabaseUrl()
  if (!existsSync(join(root, DUMP))) {
    throw new Error(`The dump is missing. Put it at ${DUMP}.`)
  }
  checkDatabase(url)
  restoreDump(url)
  runSql(url, readSql("seed.sql"), {
    new_song_count: NEW_SONG_COUNT,
    new_song_gap_hours: NEW_SONG_GAP_HOURS,
  })
  await addDemoMembers(url)
  linkImages()
  console.log("The database is filled.")
  console.log(`Sign in as a demo member: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
