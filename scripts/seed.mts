// Fills the dev database from mock_data. Run it with `pnpm db:seed`.
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, symlinkSync } from "node:fs"
import { join, relative } from "node:path"

const DUMP = "mock_data/no_embeddings.dump"
const IMAGES = "mock_data/article_images"
const PUBLIC = "apps/web/public"
const IMAGE_FOLDER = "mock-images"
const NEW_SONG_COUNT = 20
// Small enough that all new songs stay inside the last 7 days for a while.
const NEW_SONG_GAP_HOURS = 6
const DEMO_ALBUM_COUNT = 12
const MIN_ALBUM_SONGS = 6
const MAX_ALBUM_SONGS = 10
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
      "The database container cannot see mock_data. Run `docker compose up -d --wait` again.",
      { cause: error }
    )
  }
}

function copyDump(url: URL): void {
  const user = decodeURIComponent(url.username)
  const database = url.pathname.slice(1)
  const dumpDatabase = `${database}_seed_dump`
  const dropDumpDatabase = [
    "dropdb",
    "--if-exists",
    "--force",
    "-U",
    user,
    dumpDatabase,
  ]
  const variables = {
    dump_db: dumpDatabase,
    images_dir: `/${IMAGES}`,
    image_url_prefix: `/${IMAGE_FOLDER}/`,
    new_song_count: NEW_SONG_COUNT,
    new_song_gap_hours: NEW_SONG_GAP_HOURS,
    demo_album_count: DEMO_ALBUM_COUNT,
    min_album_songs: MIN_ALBUM_SONGS,
    max_album_songs: MAX_ALBUM_SONGS,
  }

  // A run that was stopped halfway can leave the temporary database behind.
  runInDb(dropDumpDatabase)
  runInDb(["createdb", "-U", user, dumpDatabase])
  try {
    runInDb([
      "pg_restore",
      "--exit-on-error",
      "--no-owner",
      "--no-privileges",
      "-U",
      user,
      "-d",
      dumpDatabase,
      `/${DUMP}`,
    ])
    runInDb(
      [
        "psql",
        "--quiet",
        "--set=ON_ERROR_STOP=1",
        ...Object.entries(variables).map(
          ([name, value]) => `--set=${name}=${value}`
        ),
        "-U",
        user,
        "-d",
        database,
      ],
      readFileSync(join(import.meta.dirname, "seed.sql"), "utf8")
    )
  } finally {
    runInDb(dropDumpDatabase)
  }
}

async function addDemoMembers(url: URL): Promise<void> {
  // Loaded here, so the checks above can stop before it is needed.
  const { hashPassword } = await import(
    join(root, "packages/shared/src/auth/password.ts")
  )
  runInDb(
    [
      "psql",
      "--quiet",
      "--set=ON_ERROR_STOP=1",
      `--set=password_hash=${await hashPassword(DEMO_PASSWORD)}`,
      "-U",
      decodeURIComponent(url.username),
      "-d",
      url.pathname.slice(1),
    ],
    readFileSync(join(import.meta.dirname, "seed-demo.sql"), "utf8")
  )
}

function linkImages(): void {
  const link = join(root, PUBLIC, IMAGE_FOLDER)
  if (existsSync(link)) return
  symlinkSync(relative(join(root, PUBLIC), join(root, IMAGES)), link)
}

try {
  const url = readDatabaseUrl()
  if (!existsSync(join(root, DUMP))) {
    throw new Error(`The dump is missing. Put it at ${DUMP}.`)
  }
  checkDatabase(url)
  copyDump(url)
  await addDemoMembers(url)
  linkImages()
  console.log("The database is filled.")
  console.log(`Sign in as a demo member: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
