import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  albums,
  artists,
  follows,
  playlists,
  rateLimits,
  recentSearches,
  sessions,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type { RecentSearchesResponse } from "@workspace/shared/types"

const ORIGIN = "http://localhost:3000"
const PASSWORD = "correct horse battery"
const MISSING_UUID = "00000000-0000-0000-0000-000000000000"

vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const { GET, POST } = await import("@/app/api/me/recent-searches/route")

const db = getDb()

async function clean() {
  await db.delete(recentSearches)
  await db.delete(follows)
  await db.delete(playlists)
  await db.delete(rateLimits)
  await db.delete(sessions)
  await db.delete(accounts)
  await db.delete(users)
  await db.delete(albums)
  await db.delete(songs)
  await db.delete(artists)
}

async function signIn(email: string) {
  const [user] = await db
    .insert(users)
    .values({ email, name: email })
    .returning()
  await db.insert(accounts).values({
    userId: user!.id,
    providerId: "credential",
    accountId: user!.id,
    password: await hashPassword(PASSWORD),
  })
  const res = await handleAuthRequest(
    new Request(`${ORIGIN}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify({ email, password: PASSWORD }),
    })
  )
  const cookie = res.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ")
  return { id: user!.id, cookie }
}

function save(cookie: string, body: unknown) {
  return POST(
    new Request(`${ORIGIN}/api/me/recent-searches`, {
      method: "POST",
      headers: { cookie },
      body: JSON.stringify(body),
    })
  )
}

async function list(cookie: string) {
  const response = await GET(
    new Request(`${ORIGIN}/api/me/recent-searches`, { headers: { cookie } })
  )
  expect(response.status).toBe(200)
  return ((await response.json()) as RecentSearchesResponse).items
}

async function addSongs(count: number) {
  for (let id = 1; id <= count; id++) {
    await db
      .insert(songs)
      .values({ id, songName: `Song ${id}`, releaseDate: "2024-01-01" })
  }
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("/api/me/recent-searches", () => {
  test("returns 401 when signed out", async () => {
    const get = await GET(new Request(`${ORIGIN}/api/me/recent-searches`))

    expect(get.status).toBe(401)
    expect((await save("", { songId: 1 })).status).toBe(401)
  })

  test.each([
    {},
    { songId: "1" },
    { songId: 0 },
    { songId: 1, albumId: 1 },
    { playlistId: "p1" },
    null,
  ])("%o returns 400", async (body) => {
    const { cookie } = await signIn("amy@example.com")

    expect((await save(cookie, body)).status).toBe(400)
  })

  test.each([
    { songId: 9 },
    { albumId: 9 },
    { artistId: 9 },
    { playlistId: MISSING_UUID },
  ])("%o returns 404", async (body) => {
    const { cookie } = await signIn("amy@example.com")

    expect((await save(cookie, body)).status).toBe(404)
  })

  test("saves all four types, newest first, with their own data", async () => {
    const amy = await signIn("amy@example.com")
    await addSongs(1)
    await db.insert(albums).values({
      id: 1,
      albumName: "Album",
      releaseDate: "2024-01-01",
      imageUrl: "https://example.com/a.jpg",
    })
    await db.insert(artists).values({ id: 1, name: "Artist" })
    const [playlist] = await db
      .insert(playlists)
      .values({ userId: amy.id, name: "Mix", visibility: "only_me" })
      .returning()

    for (const body of [
      { songId: 1 },
      { albumId: 1 },
      { artistId: 1 },
      { playlistId: playlist!.id },
    ]) {
      expect((await save(amy.cookie, body)).status).toBe(204)
    }

    expect(await list(amy.cookie)).toEqual([
      { type: "playlist", id: playlist!.id, title: "Mix", imageUrl: null },
      { type: "artist", id: 1, title: "Artist", imageUrl: null },
      {
        type: "album",
        id: 1,
        title: "Album",
        imageUrl: "https://example.com/a.jpg",
      },
      { type: "song", id: 1, title: "Song 1", imageUrl: null },
    ])
  })

  test("opening again moves it to the top without a second row", async () => {
    const { cookie } = await signIn("amy@example.com")
    await addSongs(2)

    for (const songId of [1, 2, 1]) await save(cookie, { songId })

    expect((await list(cookie)).map((item) => item.id)).toEqual([1, 2])
    expect(await db.select().from(recentSearches)).toHaveLength(2)
  })

  test("returns only the last 8, and only my own", async () => {
    const amy = await signIn("amy@example.com")
    const ben = await signIn("ben@example.com")
    await addSongs(9)

    for (let songId = 1; songId <= 9; songId++) {
      await save(amy.cookie, { songId })
    }

    expect((await list(amy.cookie)).map((item) => item.id)).toEqual([
      9, 8, 7, 6, 5, 4, 3, 2,
    ])
    expect(await list(ben.cookie)).toEqual([])
  })

  test("leaves out playlists the user may no longer see", async () => {
    const amy = await signIn("amy@example.com")
    const ben = await signIn("ben@example.com")
    const [playlist] = await db
      .insert(playlists)
      .values({ userId: ben.id, name: "Mix" })
      .returning()
    const body = { playlistId: playlist!.id }
    expect((await save(amy.cookie, body)).status).toBe(204)

    await db.update(playlists).set({ visibility: "followers" })
    expect(await list(amy.cookie)).toEqual([])
    expect((await save(amy.cookie, body)).status).toBe(404)

    await db.insert(follows).values({ followerId: amy.id, followedId: ben.id })
    expect(await list(amy.cookie)).toHaveLength(1)

    await db.update(playlists).set({ visibility: "only_me" })
    expect(await list(amy.cookie)).toEqual([])
    expect((await save(amy.cookie, body)).status).toBe(404)
  })
})
