import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  albums,
  albumsSongs,
  likes,
  listens,
  rateLimits,
  sessions,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type {
  Album,
  MarksResponse,
  SearchResponse,
  Song,
  SongsResponse,
} from "@workspace/shared/types"

const ORIGIN = "http://localhost:3000"
const PASSWORD = "correct horse battery"

vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const likesRoute = await import("@/app/api/me/likes/route")
const listensRoute = await import("@/app/api/me/listens/route")
const songsRoute = await import("@/app/api/songs/route")
const songRoute = await import("@/app/api/songs/[id]/route")
const albumRoute = await import("@/app/api/albums/[id]/route")
const searchRoute = await import("@/app/api/search/route")

const db = getDb()
const ROUTES = [
  { name: "likes", route: likesRoute, table: likes },
  { name: "listens", route: listensRoute, table: listens },
]

async function clean() {
  await db.delete(likes)
  await db.delete(listens)
  await db.delete(rateLimits)
  await db.delete(sessions)
  await db.delete(accounts)
  await db.delete(users)
  await db.delete(albumsSongs)
  await db.delete(albums)
  await db.delete(songs)
}

async function signIn(email: string): Promise<string> {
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
  return res.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ")
}

function request(cookie: string, path: string, init?: RequestInit) {
  return new Request(`${ORIGIN}${path}`, { ...init, headers: { cookie } })
}

function post(cookie: string, body: unknown) {
  return request(cookie, "/api/me/marks", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

function remove(cookie: string, query: string) {
  return request(cookie, `/api/me/marks?${query}`, { method: "DELETE" })
}

// The marks the four read endpoints show for song 1 and album 1.
async function readMarks(cookie: string) {
  const params = { params: Promise.resolve({ id: "1" }) }
  const song = (await (
    await songRoute.GET(request(cookie, "/api/songs/1"), params)
  ).json()) as Song
  const album = (await (
    await albumRoute.GET(request(cookie, "/api/albums/1"), params)
  ).json()) as Album
  const list = (await (
    await songsRoute.GET(request(cookie, "/api/songs"))
  ).json()) as SongsResponse
  const search = (await (
    await searchRoute.GET(request(cookie, "/api/search?q=Sky"))
  ).json()) as SearchResponse

  const marks = (item: { isLiked: boolean; isListened: boolean }) => [
    item.isLiked,
    item.isListened,
  ]
  return {
    song: marks(song),
    album: marks(album),
    track: album.tracks[0]!.isLiked,
    songList: marks(list.songs[0]!),
    searchSong: marks(search.songs[0]!),
    searchAlbum: marks(search.albums[0]!),
  }
}

const NOTHING = [false, false]

beforeEach(async () => {
  await clean()
  await db
    .insert(songs)
    .values({ id: 1, songName: "Sky", releaseDate: "2026-06-12" })
  await db
    .insert(albums)
    .values({ id: 1, albumName: "Sky", releaseDate: "2026-06-12" })
  await db.insert(albumsSongs).values({ albumId: 1, songId: 1, trackNumber: 1 })
})
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe.each(ROUTES)("/api/me/$name", ({ route, table }) => {
  test("saves and removes songs and albums, also when sent twice", async () => {
    const cookie = await signIn("amy@example.com")

    for (const target of [{ songId: 1 }, { albumId: 1 }]) {
      expect((await route.POST(post(cookie, target))).status).toBe(204)
      expect((await route.POST(post(cookie, target))).status).toBe(204)
    }
    expect(await db.select().from(table)).toHaveLength(2)

    for (const query of ["songId=1", "albumId=1"]) {
      expect((await route.DELETE(remove(cookie, query))).status).toBe(204)
      expect((await route.DELETE(remove(cookie, query))).status).toBe(204)
    }
    expect(await db.select().from(table)).toHaveLength(0)
  })

  test("returns 400 without exactly one ID", async () => {
    const cookie = await signIn("amy@example.com")

    for (const body of [
      {},
      { songId: 1, albumId: 1 },
      { songId: "1" },
      { songId: 1.5 },
      null,
    ]) {
      expect((await route.POST(post(cookie, body))).status).toBe(400)
    }
    for (const query of ["", "songId=1&albumId=1", "songId=abc", "albumId="]) {
      expect((await route.DELETE(remove(cookie, query))).status).toBe(400)
    }
    expect(await db.select().from(table)).toHaveLength(0)
  })

  test("returns 404 for an unknown song or album", async () => {
    const cookie = await signIn("amy@example.com")

    expect((await route.POST(post(cookie, { songId: 9 }))).status).toBe(404)
    expect((await route.POST(post(cookie, { albumId: 9 }))).status).toBe(404)
  })

  test("returns 401 when signed out", async () => {
    expect((await route.POST(post("", { songId: 1 }))).status).toBe(401)
    expect((await route.DELETE(remove("", "songId=1"))).status).toBe(401)
    expect(await db.select().from(table)).toHaveLength(0)
  })
})

describe.each(ROUTES)("GET /api/me/$name", ({ route, table }) => {
  async function list(cookie: string, query = "") {
    const res = await route.GET(request(cookie, `/api/me/marks?${query}`))
    expect(res.status).toBe(200)
    return (await res.json()) as MarksResponse
  }

  async function findUserId(email: string) {
    const all = await db.select().from(users)
    return all.find((user) => user.email === email)!.id
  }

  const names = (data: MarksResponse) =>
    data.items.map((item) => `${item.type} ${item.id}`)

  test("returns 401 when signed out and 400 for a bad filter", async () => {
    expect((await route.GET(request("", "/api/me/marks"))).status).toBe(401)
    const cookie = await signIn("amy@example.com")
    for (const query of ["type=artists", "sort=plays", "page=0", "page=x"]) {
      const res = await route.GET(request(cookie, `/api/me/marks?${query}`))
      expect(res.status).toBe(400)
    }
  })

  test("returns the user's own songs and albums, filtered and sorted", async () => {
    const amy = await signIn("amy@example.com")
    await signIn("bob@example.com")
    const amyId = await findUserId("amy@example.com")
    const bobId = await findUserId("bob@example.com")
    await db
      .insert(songs)
      .values({ id: 2, songName: "Rain", releaseDate: "2026-01-01" })
    await db.insert(table).values([
      { userId: amyId, songId: 1, createdAt: new Date("2026-03-01") },
      { userId: amyId, albumId: 1, createdAt: new Date("2026-02-01") },
      { userId: amyId, songId: 2, createdAt: new Date("2026-01-01") },
      { userId: bobId, albumId: 1 },
    ])
    // Song 2 gets the most likes, then album 1, then song 1.
    const fans = await db
      .insert(users)
      .values(
        ["c", "d", "e", "f", "g"].map((name) => ({
          email: `${name}@example.com`,
          name,
        }))
      )
      .returning()
    await db
      .insert(likes)
      .values([
        ...fans.map((fan) => ({ userId: fan.id, songId: 2 })),
        ...fans.slice(0, 2).map((fan) => ({ userId: fan.id, albumId: 1 })),
      ])

    const popular = await list(amy)
    expect(names(popular)).toEqual(["song 2", "album 1", "song 1"])
    expect(popular.items[2]).toEqual({
      type: "song",
      id: 1,
      title: "Sky",
      artist: "",
      imageUrl: null,
    })
    expect(popular.hasMore).toBe(false)
    expect(names(await list(amy, "sort=newest"))).toEqual([
      "song 1",
      "album 1",
      "song 2",
    ])
    expect(names(await list(amy, "sort=oldest"))).toEqual([
      "song 2",
      "album 1",
      "song 1",
    ])
    expect(names(await list(amy, "type=songs"))).toEqual(["song 2", "song 1"])
    expect(names(await list(amy, "type=albums"))).toEqual(["album 1"])
  })

  test("returns 12 items per page", async () => {
    const cookie = await signIn("amy@example.com")
    const userId = await findUserId("amy@example.com")
    const ids = Array.from({ length: 13 }, (_, index) => index + 2)
    await db
      .insert(songs)
      .values(
        ids.map((id) => ({ id, songName: "x", releaseDate: "2026-01-01" }))
      )
    await db.insert(table).values(ids.map((songId) => ({ userId, songId })))

    const first = await list(cookie)
    const second = await list(cookie, "page=2")
    expect([first.items.length, first.hasMore]).toEqual([12, true])
    expect([second.items.length, second.hasMore]).toEqual([1, false])
    expect(new Set([...names(first), ...names(second)]).size).toBe(13)
  })
})

describe("isLiked and isListened", () => {
  test("show only the signed-in user's marks", async () => {
    const amy = await signIn("amy@example.com")
    const bob = await signIn("bob@example.com")
    await likesRoute.POST(post(amy, { songId: 1 }))
    await listensRoute.POST(post(amy, { albumId: 1 }))

    expect(await readMarks(amy)).toEqual({
      song: [true, false],
      album: [false, true],
      track: true,
      songList: [true, false],
      searchSong: [true, false],
      searchAlbum: [false, true],
    })
    for (const cookie of [bob, ""]) {
      expect(await readMarks(cookie)).toEqual({
        song: NOTHING,
        album: NOTHING,
        track: false,
        songList: NOTHING,
        searchSong: NOTHING,
        searchAlbum: NOTHING,
      })
    }
  })

  test("marking an album as listened does not mark its tracks", async () => {
    const cookie = await signIn("amy@example.com")
    await listensRoute.POST(post(cookie, { albumId: 1 }))

    expect((await readMarks(cookie)).song).toEqual(NOTHING)
    expect(await db.select().from(listens)).toHaveLength(1)
  })
})
