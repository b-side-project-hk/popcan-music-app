import { afterAll, beforeEach, describe, expect, test } from "vitest"

import { GET } from "@/app/api/songs/route"
import { getDb } from "@workspace/shared/db/client"
import {
  albumsSongs,
  artists,
  likes,
  roles,
  songs,
  songsArtistsRoles,
  users,
} from "@workspace/shared/db/schema"
import type { SongsResponse } from "@workspace/shared/types"

const PAGE_SIZE = 12
const THIS_YEAR = new Date().getFullYear()
const db = getDb()

async function get(query = "") {
  return GET(new Request(`http://localhost/api/songs${query}`))
}

async function getOk(query = "") {
  const response = await get(query)
  expect(response.status).toBe(200)
  return (await response.json()) as SongsResponse
}

async function clean() {
  await db.delete(likes)
  await db.delete(albumsSongs)
  await db.delete(songsArtistsRoles)
  await db.delete(songs)
  await db.delete(artists)
  await db.delete(roles)
  await db.delete(users)
}

async function addSong(id: number, title: string, releaseDate: string) {
  await db.insert(songs).values({ id, songName: title, releaseDate })
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/songs", () => {
  test("returns 12 songs per page and hasMore is right on the last page", async () => {
    for (let id = 1; id <= 25; id++) {
      await addSong(id, `Song ${id}`, "2024-01-01")
    }

    const first = await getOk()
    const second = await getOk("?page=2")
    const third = await getOk("?page=3")

    expect(first.songs).toHaveLength(PAGE_SIZE)
    expect(first.hasMore).toBe(true)
    expect(second.songs).toHaveLength(PAGE_SIZE)
    expect(second.hasMore).toBe(true)
    expect(third.songs).toHaveLength(1)
    expect(third.hasMore).toBe(false)
    const ids = [...first.songs, ...second.songs, ...third.songs].map(
      (song) => song.id
    )
    expect(new Set(ids).size).toBe(25)
  })

  test("hasMore is false when the last page is exactly full", async () => {
    for (let id = 1; id <= PAGE_SIZE; id++) {
      await addSong(id, `Song ${id}`, "2024-01-01")
    }
    expect((await getOk()).hasMore).toBe(false)
  })

  test("returns the shape from the docs with singers, then featured artists", async () => {
    await addSong(1, "Sky", "2026-12-01")
    await db.insert(roles).values([
      { id: 1, roleName: "singer" },
      { id: 2, roleName: "featuring" },
      { id: 3, roleName: "composer" },
    ])
    await db.insert(artists).values([
      { id: 1, name: "Amy" },
      { id: 2, name: "Ben" },
      { id: 3, name: "Cat" },
      { id: 4, name: "Dan" },
    ])
    await db.insert(songsArtistsRoles).values([
      { songId: 1, artistId: 3, roleId: 2, workGroupIndex: 0 },
      { songId: 1, artistId: 2, roleId: 1, workGroupIndex: 1 },
      { songId: 1, artistId: 1, roleId: 1, workGroupIndex: 0 },
      { songId: 1, artistId: 4, roleId: 3, workGroupIndex: 0 },
    ])

    const { songs: rows } = await getOk()

    expect(rows).toEqual([
      {
        id: 1,
        title: "Sky",
        artist: "Amy, Ben, Cat",
        imageUrl: null,
        releaseDate: "2026-12-01",
        isLiked: false,
        isListened: false,
      },
    ])
  })

  test("year filters by release year", async () => {
    await addSong(1, "A", "2023-12-31")
    await addSong(2, "B", "2024-01-01")
    await addSong(3, "C", "2024-12-31")
    await addSong(4, "D", "2025-01-01")

    const { songs: rows } = await getOk("?year=2024&sort=oldest")

    expect(rows.map((song) => song.id)).toEqual([2, 3])
  })

  test("an empty year means all years", async () => {
    await addSong(1, "A", "2023-01-01")
    await addSong(2, "B", "2024-01-01")
    expect((await getOk("?year=")).songs).toHaveLength(2)
  })

  test("new=true keeps songs published in the last 7 days", async () => {
    await db.insert(songs).values([
      {
        id: 1,
        songName: "Fresh",
        releaseDate: "2024-01-01",
        publishTime: new Date(),
      },
      {
        id: 2,
        songName: "Old",
        releaseDate: "2024-01-01",
        publishTime: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      },
      { id: 3, songName: "Unknown", releaseDate: "2024-01-01" },
    ])

    const { songs: rows } = await getOk("?new=true")

    expect(rows.map((song) => song.id)).toEqual([1])
  })

  test("q matches a title or an artist name, ignoring case", async () => {
    await addSong(1, "Blue Sky", "2024-01-01")
    await addSong(2, "Rain", "2024-01-02")
    await addSong(3, "Other", "2024-01-03")
    await db.insert(roles).values({ id: 1, roleName: "singer" })
    await db.insert(artists).values({ id: 1, name: "Skyler" })
    await db
      .insert(songsArtistsRoles)
      .values({ songId: 2, artistId: 1, roleId: 1, workGroupIndex: 0 })

    const { songs: rows } = await getOk("?q=SKY&sort=oldest")

    expect(rows.map((song) => song.id)).toEqual([1, 2])
  })

  test("% and _ in q are normal characters", async () => {
    await addSong(1, "100% Love", "2024-01-01")
    await addSong(2, "A_B", "2024-01-02")
    await addSong(3, "AxB", "2024-01-03")
    await addSong(4, "Other", "2024-01-04")

    expect((await getOk("?q=%25")).songs.map((s) => s.id)).toEqual([1])
    expect((await getOk("?q=A_B")).songs.map((s) => s.id)).toEqual([2])
    expect((await getOk("?q=_")).songs.map((s) => s.id)).toEqual([2])
  })

  test("newest and oldest sort by release date", async () => {
    await addSong(1, "A", "2024-01-01")
    await addSong(2, "B", "2025-01-01")
    await addSong(3, "C", "2023-01-01")

    const newest = await getOk("?sort=newest")
    const oldest = await getOk("?sort=oldest")

    expect(newest.songs.map((song) => song.id)).toEqual([2, 1, 3])
    expect(oldest.songs.map((song) => song.id)).toEqual([3, 1, 2])
  })

  test("popularity is the default and counts likes, then newest, then highest id", async () => {
    await addSong(1, "A", "2024-01-01")
    await addSong(2, "B", "2025-01-01")
    await addSong(3, "C", "2025-01-01")
    await addSong(4, "D", "2020-01-01")
    const [first, second] = await db
      .insert(users)
      .values([
        { email: "a@example.com", name: "A" },
        { email: "b@example.com", name: "B" },
      ])
      .returning()
    await db.insert(likes).values([
      { userId: first!.id, songId: 4 },
      { userId: second!.id, songId: 4 },
      { userId: first!.id, songId: 1 },
    ])

    const defaults = await getOk()
    const explicit = await getOk("?sort=popularity")

    expect(defaults.songs.map((song) => song.id)).toEqual([4, 1, 3, 2])
    expect(explicit).toEqual(defaults)
  })

  test.each([
    "?year=2021",
    `?year=${THIS_YEAR + 1}`,
    "?year=abc",
    "?year=2024.5",
    "?sort=best",
    "?page=0",
    "?page=-1",
    "?page=abc",
    "?new=yes",
  ])("%s returns 400 with an error message", async (query) => {
    const response = await get(query)

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: expect.any(String) })
  })
})
