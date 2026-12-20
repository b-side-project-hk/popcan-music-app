import { afterAll, beforeEach, describe, expect, test } from "vitest"

import { GET } from "@/app/api/albums/[id]/route"
import { getDb } from "@workspace/shared/db/client"
import {
  albums,
  albumsArtists,
  albumsSongs,
  artists,
  reviews,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type { Album } from "@workspace/shared/types"

const db = getDb()
const USER_IDS = [1, 2, 3].map((n) => `00000000-0000-4000-8000-00000000000${n}`)

async function get(id: string) {
  return GET(new Request(`http://localhost/api/albums/${id}`), {
    params: Promise.resolve({ id }),
  })
}

async function clean() {
  await db.delete(reviews)
  await db.delete(albumsSongs)
  await db.delete(albumsArtists)
  await db.delete(albums)
  await db.delete(songs)
  await db.delete(artists)
  await db.delete(users)
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/albums/:id", () => {
  test("returns 404 for an unknown ID and an ID that is not a number", async () => {
    expect((await get("999")).status).toBe(404)
    expect((await get("abc")).status).toBe(404)
    expect((await get("1.5")).status).toBe(404)
    expect((await get("99999999999")).status).toBe(404)
  })

  test("returns the album with artists and tracks in order", async () => {
    await db.insert(artists).values([
      { id: 1, name: "Amy" },
      { id: 2, name: "Bob" },
    ])
    await db.insert(albums).values({
      id: 20,
      albumName: "Blue",
      releaseDate: "2026-12-01",
      appleMusicUrl: "https://music.apple.com/x",
    })
    await db.insert(albumsArtists).values([
      { albumId: 20, artistId: 2, position: 2 },
      { albumId: 20, artistId: 1, position: 1 },
    ])
    await db.insert(songs).values([
      { id: 10, songName: "Second", releaseDate: "2026-12-01" },
      { id: 11, songName: "First", releaseDate: "2026-12-01" },
    ])
    await db.insert(albumsSongs).values([
      { albumId: 20, songId: 10, trackNumber: 2 },
      { albumId: 20, songId: 11, trackNumber: 1 },
    ])

    const response = await get("20")
    const album = (await response.json()) as Album

    expect(response.status).toBe(200)
    expect(album.title).toBe("Blue")
    expect(album.releaseDate).toBe("2026-12-01")
    expect(album.appleMusicUrl).toBe("https://music.apple.com/x")
    expect(album.spotifyUrl).toBeNull()
    expect(album.artists).toEqual([
      { id: 1, name: "Amy" },
      { id: 2, name: "Bob" },
    ])
    expect(album.tracks).toEqual([
      { id: 11, number: 1, title: "First", isLiked: false },
      { id: 10, number: 2, title: "Second", isLiked: false },
    ])
    expect(album.rating).toBeNull()
    expect(album.ratingCount).toBe(0)
  })

  test("averages ratings to 1 decimal and skips only-me reviews", async () => {
    await db.insert(users).values(
      USER_IDS.map((id, index) => ({
        id,
        email: `u${index}@example.com`,
        name: `User ${index}`,
      }))
    )
    await db
      .insert(albums)
      .values({ id: 20, albumName: "Blue", releaseDate: "2026-12-01" })
    await db.insert(reviews).values([
      { userId: USER_IDS[0]!, albumId: 20, rating: "5", text: "a" },
      { userId: USER_IDS[1]!, albumId: 20, rating: "4", text: "b" },
      {
        userId: USER_IDS[2]!,
        albumId: 20,
        rating: "1",
        text: "c",
        visibility: "only_me",
      },
    ])

    const album = (await (await get("20")).json()) as Album

    expect(album.rating).toBe(4.5)
    expect(album.ratingCount).toBe(2)
  })
})
