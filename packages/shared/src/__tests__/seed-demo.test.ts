import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { eq, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest"

import { albums, songs, users } from "../db/schema.js"

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url))
const DEMO_SQL = readFileSync(`${ROOT}/scripts/seed-demo.sql`, "utf8")
const DEMO_PASSWORD = "popcan demo password"
const ORIGIN = "http://localhost:3000"
const SONG_COUNT = 60
const ALBUM_COUNT = 12
const MEMBER_COUNT = 30

vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL ?? "")
vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)
vi.stubEnv("GOOGLE_CLIENT_ID", "test-client-id")
vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-client-secret")

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")

const db = drizzle(process.env.TEST_DATABASE_URL ?? "")

async function count(query: string): Promise<number> {
  const result = await db.execute(sql.raw(`select count(*)::int as n ${query}`))
  return Number(result.rows[0]!.n)
}

async function runDemoSeed() {
  const database = new URL(process.env.TEST_DATABASE_URL ?? "").pathname.slice(
    1
  )
  execFileSync(
    "docker",
    [
      "compose",
      "exec",
      "-T",
      "db",
      "psql",
      "--quiet",
      "--set=ON_ERROR_STOP=1",
      `--set=password_hash=${await hashPassword(DEMO_PASSWORD)}`,
      "-U",
      "postgres",
      "-d",
      database,
    ],
    { cwd: ROOT, input: DEMO_SQL, stdio: ["pipe", "pipe", "inherit"] }
  )
}

beforeAll(async () => {
  await db.execute(
    sql`truncate public.users, curated.songs, curated.albums, curated.artists cascade`
  )
  await db.insert(songs).values(
    Array.from({ length: SONG_COUNT }, (_, i) => ({
      songName: `Song ${i + 1}`,
      releaseDate: "2024-01-01",
    }))
  )
  await db.insert(albums).values(
    Array.from({ length: ALBUM_COUNT }, (_, i) => ({
      albumName: `Album ${i + 1}`,
      releaseDate: "2024-01-01",
    }))
  )
  await runDemoSeed()
})

afterAll(async () => {
  await db.$client.end()
})

describe("demo members", () => {
  test("30 members have demo emails and some Chinese names", async () => {
    const rows = await db.select().from(users)

    expect(rows).toHaveLength(MEMBER_COUNT)
    expect(rows.some((row) => /\p{Script=Han}/u.test(row.name))).toBe(true)
    expect(rows.map((row) => row.email)).toContain("demo30@example.com")
  })

  test("a member signs in with the demo password", async () => {
    const send = (password: string) =>
      handleAuthRequest(
        new Request(`${ORIGIN}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { "content-type": "application/json", origin: ORIGIN },
          body: JSON.stringify({ email: "demo1@example.com", password }),
        })
      )

    expect((await send(DEMO_PASSWORD)).status).toBe(200)
    expect((await send("wrong password")).status).toBe(401)
  })

  test("running it again gives the same rows and keeps other users", async () => {
    const [other] = await db
      .insert(users)
      .values({ email: "other@example.com", name: "Other" })
      .returning()
    const tables = ["follows", "likes", "reviews", "playlists", "notifications"]
    const before = await Promise.all(tables.map((t) => count(`from ${t}`)))
    const ids = await db.execute(sql`select id from public.reviews order by id`)

    await runDemoSeed()

    expect(await Promise.all(tables.map((t) => count(`from ${t}`)))).toEqual(
      before
    )
    const after = await db.execute(
      sql`select id from public.reviews order by id`
    )
    expect(after.rows).toEqual(ids.rows)
    const rows = await db.select().from(users).where(eq(users.id, other!.id))
    expect(rows[0]!.name).toBe("Other")
  })

  test("members have follows both ways and blocks", async () => {
    expect(
      await count(
        "from follows a join follows b on a.follower_id = b.followed_id and a.followed_id = b.follower_id"
      )
    ).toBeGreaterThan(0)
    expect(await count("from blocks")).toBeGreaterThanOrEqual(2)
  })

  test("profiles use all 3 visibility choices", async () => {
    const result = await db.execute(
      sql`select count(distinct visibility)::int as n from public.users`
    )
    expect(result.rows[0]!.n).toBe(3)
    expect(
      await count("from users where description is not null")
    ).toBeGreaterThan(0)
    expect(await count("from user_interests")).toBeGreaterThan(0)
  })

  test("songs have different numbers of likes", async () => {
    const result = await db.execute(
      sql`select count(*)::int as likes from public.likes where song_id is not null group by song_id`
    )
    const counts = result.rows.map((row) => row.likes)

    expect(new Set(counts).size).toBe(counts.length)
    expect(
      await count("from likes where album_id is not null")
    ).toBeGreaterThan(0)
    expect(
      await count("from listens where song_id is not null")
    ).toBeGreaterThan(0)
    expect(
      await count("from listens where album_id is not null")
    ).toBeGreaterThan(0)
  })

  test("reviews are varied and one song has 15 public ones", async () => {
    const result = await db.execute(sql`
      select count(distinct visibility)::int as visibilities,
        count(distinct rating)::int as ratings
      from public.reviews`)
    const popular = await db.execute(sql`
      select count(*)::int as n from public.reviews
      where visibility = 'public' and song_id is not null
      group by song_id order by n desc limit 1`)

    expect(result.rows[0]).toEqual({
      visibilities: 3,
      ratings: expect.any(Number),
    })
    expect(Number(result.rows[0]!.ratings)).toBeGreaterThan(3)
    expect(Number(popular.rows[0]!.n)).toBeGreaterThanOrEqual(15)
    expect(
      await count("from reviews where length(text) > 600")
    ).toBeGreaterThan(0)
    expect(await count("from review_likes")).toBeGreaterThan(0)
    expect(await count("from review_drafts")).toBeGreaterThan(0)
  })

  test("playlists are varied, one is empty and one has 30 songs", async () => {
    const sizes = await db.execute(sql`
      select count(ps.song_id)::int as n
      from public.playlists p left join public.playlist_songs ps on ps.playlist_id = p.id
      group by p.id`)
    const counts = sizes.rows.map((row) => row.n)

    expect(counts).toContain(0)
    expect(counts).toContain(30)
    expect(
      await count("from (select distinct visibility from playlists) v")
    ).toBe(3)
    expect(await count("from playlist_saves")).toBeGreaterThan(0)
  })

  test("notifications are read and unread, some older than 5 days", async () => {
    expect(await count("from notifications where is_read")).toBeGreaterThan(0)
    expect(await count("from notifications where not is_read")).toBeGreaterThan(
      0
    )
    expect(
      await count(
        "from notifications where created_at < now() - interval '5 days'"
      )
    ).toBeGreaterThan(0)
  })

  test("demo1 has every kind of data", async () => {
    const demo1 =
      "(select id from public.users where email = 'demo1@example.com')"
    const checks = [
      `from follows where follower_id = ${demo1}`,
      `from follows where followed_id = ${demo1}`,
      `from blocks where blocker_id = ${demo1}`,
      `from likes where user_id = ${demo1} and song_id is not null`,
      `from likes where user_id = ${demo1} and album_id is not null`,
      `from listens where user_id = ${demo1}`,
      `from reviews where user_id = ${demo1} and visibility = 'public'`,
      `from reviews where user_id = ${demo1} and visibility = 'followers'`,
      `from reviews where user_id = ${demo1} and visibility = 'only_me'`,
      `from reviews where user_id = ${demo1} and length(text) > 600`,
      `from review_drafts where user_id = ${demo1}`,
      `from review_likes join reviews r on r.id = review_id where r.user_id = ${demo1}`,
      `from playlists where user_id = ${demo1} and visibility = 'public'`,
      `from playlists where user_id = ${demo1} and visibility = 'followers'`,
      `from playlists where user_id = ${demo1} and visibility = 'only_me'`,
      `from playlist_saves s join playlists p on p.id = s.playlist_id where p.user_id = ${demo1}`,
      `from notifications where user_id = ${demo1} and is_read`,
      `from notifications where user_id = ${demo1} and not is_read`,
      `from notifications where user_id = ${demo1} and created_at < now() - interval '5 days'`,
    ]

    for (const check of checks) {
      expect(await count(check), check).toBeGreaterThan(0)
    }
  })
})
