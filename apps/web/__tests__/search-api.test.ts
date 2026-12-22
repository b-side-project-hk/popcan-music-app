import { afterAll, beforeEach, describe, expect, test } from "vitest"

import { GET } from "@/app/api/search/route"
import { getDb } from "@workspace/shared/db/client"
import {
  albums,
  albumsArtists,
  albumsSongs,
  artists,
  playlists,
  playlistSaves,
  roles,
  songs,
  songsArtistsRoles,
  users,
} from "@workspace/shared/db/schema"
import type { SearchResponse } from "@workspace/shared/types"

const db = getDb()

async function get(query: string) {
  return GET(new Request(`http://localhost/api/search${query}`))
}

async function getOk(query: string) {
  const response = await get(query)
  expect(response.status).toBe(200)
  return (await response.json()) as SearchResponse
}

async function clean() {
  await db.delete(playlistSaves)
  await db.delete(playlists)
  await db.delete(albumsArtists)
  await db.delete(albumsSongs)
  await db.delete(albums)
  await db.delete(songsArtistsRoles)
  await db.delete(songs)
  await db.delete(artists)
  await db.delete(roles)
  await db.delete(users)
}

async function addSinger(songId: number, artistId: number, name: string) {
  await db
    .insert(roles)
    .values({ id: 1, roleName: "singer" })
    .onConflictDoNothing()
  await db.insert(artists).values({ id: artistId, name })
  await db
    .insert(songsArtistsRoles)
    .values({ songId, artistId, roleId: 1, workGroupIndex: 0 })
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/search", () => {
  test("returns the four groups in the shape from the docs", async () => {
    await db
      .insert(songs)
      .values({ id: 1, songName: "Sky", releaseDate: "2026-12-01" })
    await addSinger(1, 7, "Amy")
    await db
      .insert(albums)
      .values({ id: 1, albumName: "Sky Album", releaseDate: "2026-11-01" })
    await db
      .insert(albumsArtists)
      .values({ albumId: 1, artistId: 7, position: 0 })
    const [user] = await db
      .insert(users)
      .values({ email: "a@example.com", name: "A" })
      .returning()
    const [playlist] = await db
      .insert(playlists)
      .values({ userId: user!.id, name: "Sky mix" })
      .returning()

    const result = await getOk("?q=sky")

    expect(result).toEqual({
      songs: [
        {
          id: 1,
          title: "Sky",
          artist: "Amy",
          imageUrl: null,
          releaseDate: "2026-12-01",
          isLiked: false,
          isListened: false,
        },
      ],
      albums: [
        {
          id: 1,
          title: "Sky Album",
          artist: "Amy",
          imageUrl: null,
          releaseDate: "2026-11-01",
          isLiked: false,
          isListened: false,
        },
      ],
      artists: [],
      playlists: [{ id: playlist!.id, name: "Sky mix" }],
      hasMore: false,
    })
  })

  test("songs and albums match the artist name, artists show roles", async () => {
    await db
      .insert(songs)
      .values({ id: 1, songName: "Rain", releaseDate: "2024-01-01" })
    await addSinger(1, 1, "Skyler")
    await db
      .insert(albums)
      .values({ id: 1, albumName: "Storm", releaseDate: "2024-01-01" })
    await db
      .insert(albumsArtists)
      .values({ albumId: 1, artistId: 1, position: 0 })

    const result = await getOk("?q=SKY")

    expect(result.songs.map((s) => s.id)).toEqual([1])
    expect(result.albums.map((a) => a.id)).toEqual([1])
    expect(result.artists).toEqual([
      { id: 1, name: "Skyler", imageUrl: null, roles: ["Vocal"] },
    ])
  })

  test("playlists that are not public never show", async () => {
    const [user] = await db
      .insert(users)
      .values({ email: "a@example.com", name: "A" })
      .returning()
    await db.insert(playlists).values([
      { userId: user!.id, name: "Mix public", visibility: "public" },
      { userId: user!.id, name: "Mix friends", visibility: "followers" },
      { userId: user!.id, name: "Mix private", visibility: "only_me" },
    ])

    const result = await getOk("?q=mix")

    expect(result.playlists.map((p) => p.name)).toEqual(["Mix public"])
  })

  test("playlists with more saves come first", async () => {
    const [owner, fan] = await db
      .insert(users)
      .values([
        { email: "a@example.com", name: "A" },
        { email: "b@example.com", name: "B" },
      ])
      .returning()
    const [first, second] = await db
      .insert(playlists)
      .values([
        { userId: owner!.id, name: "Mix 1" },
        { userId: owner!.id, name: "Mix 2" },
      ])
      .returning()
    await db
      .insert(playlistSaves)
      .values({ userId: fan!.id, playlistId: second!.id })

    const result = await getOk("?q=mix")

    expect(result.playlists.map((p) => p.id)).toEqual([second!.id, first!.id])
  })

  test("% and _ are normal characters", async () => {
    await db.insert(songs).values([
      { id: 1, songName: "100% Love", releaseDate: "2024-01-01" },
      { id: 2, songName: "Other", releaseDate: "2024-01-01" },
    ])

    expect((await getOk("?q=%25")).songs.map((s) => s.id)).toEqual([1])
    expect((await getOk("?q=_")).songs).toEqual([])
  })

  test("limit, page and hasMore work, and types limits the groups", async () => {
    for (let id = 1; id <= 6; id++) {
      await db
        .insert(songs)
        .values({ id, songName: `Song ${id}`, releaseDate: `2024-01-0${id}` })
    }

    const first = await getOk("?q=song&types=songs")
    const second = await getOk("?q=song&types=songs&page=2")
    const big = await getOk("?q=song&limit=50")

    expect(first.songs).toHaveLength(4)
    expect(first.hasMore).toBe(true)
    expect(second.songs).toHaveLength(2)
    expect(second.hasMore).toBe(false)
    expect(big.songs).toHaveLength(6)
    expect(first.albums).toEqual([])
  })

  test.each([
    "",
    "?q=",
    "?q=%20",
    "?q=a&types=people",
    "?q=a&types=",
    "?q=a&limit=0",
    "?q=a&limit=51",
    "?q=a&limit=abc",
    "?q=a&page=0",
    "?q=a&page=abc",
  ])("%s returns 400", async (query) => {
    const response = await get(query)

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: expect.any(String) })
  })
})
