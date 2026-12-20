import { afterAll, beforeEach, describe, expect, test } from "vitest"

import { GET } from "@/app/api/songs/[id]/route"
import { getDb } from "@workspace/shared/db/client"
import {
  albumsSongs,
  artists,
  likes,
  reviews,
  roles,
  songs,
  songsArtistsRoles,
  users,
} from "@workspace/shared/db/schema"
import type { Song } from "@workspace/shared/types"

const db = getDb()
const USER_IDS = [1, 2, 3, 4].map(
  (n) => `00000000-0000-4000-8000-00000000000${n}`
)

async function get(id: string) {
  return GET(new Request(`http://localhost/api/songs/${id}`), {
    params: Promise.resolve({ id }),
  })
}

async function clean() {
  await db.delete(reviews)
  await db.delete(likes)
  await db.delete(albumsSongs)
  await db.delete(songsArtistsRoles)
  await db.delete(songs)
  await db.delete(artists)
  await db.delete(roles)
  await db.delete(users)
}

async function addUsers() {
  await db.insert(users).values(
    USER_IDS.map((id, index) => ({
      id,
      email: `u${index}@example.com`,
      name: `User ${index}`,
    }))
  )
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/songs/:id", () => {
  test("returns 404 for an unknown ID and an ID that is not a number", async () => {
    expect((await get("999")).status).toBe(404)
    expect((await get("abc")).status).toBe(404)
    expect((await get("1.5")).status).toBe(404)
    expect((await get("99999999999")).status).toBe(404)
  })

  test("returns the song with artists, credits and no ratings", async () => {
    await db.insert(roles).values([
      { id: 1, roleName: "singer" },
      { id: 2, roleName: "featuring" },
      { id: 3, roleName: "composer" },
      { id: 4, roleName: "lyricist" },
      { id: 5, roleName: "rap_lyricist" },
      { id: 6, roleName: "producer" },
      { id: 7, roleName: "arranger" },
    ])
    await db.insert(artists).values([
      { id: 1, name: "Amy" },
      { id: 2, name: "Bob" },
      { id: 3, name: "Cat" },
    ])
    await db.insert(songs).values({
      id: 10,
      songName: "Sky",
      releaseDate: "2026-06-12",
      spotifyUrl: "https://open.spotify.com/track/x",
    })
    await db.insert(songsArtistsRoles).values([
      { songId: 10, artistId: 1, roleId: 1 },
      { songId: 10, artistId: 3, roleId: 2 },
      { songId: 10, artistId: 2, roleId: 6 },
      { songId: 10, artistId: 2, roleId: 7 },
      { songId: 10, artistId: 1, roleId: 4 },
      { songId: 10, artistId: 1, roleId: 5 },
      { songId: 10, artistId: 3, roleId: 3 },
    ])

    const response = await get("10")
    const song = (await response.json()) as Song

    expect(response.status).toBe(200)
    expect(song.title).toBe("Sky")
    expect(song.releaseDate).toBe("2026-06-12")
    expect(song.spotifyUrl).toBe("https://open.spotify.com/track/x")
    expect(song.appleMusicUrl).toBeNull()
    expect(song.artists).toEqual([
      { id: 1, name: "Amy" },
      { id: 3, name: "Cat" },
    ])
    expect(song.credits).toEqual([
      { artistId: 3, name: "Cat", imageUrl: null, roles: ["Composer"] },
      {
        artistId: 2,
        name: "Bob",
        imageUrl: null,
        roles: ["Arranger", "Producer"],
      },
      { artistId: 1, name: "Amy", imageUrl: null, roles: ["Lyricist"] },
    ])
    expect(song.rating).toBeNull()
    expect(song.ratingCount).toBe(0)
    expect(song.myReview).toBeNull()
    expect(song.myDraft).toBeNull()
  })

  test("averages ratings to 1 decimal and skips only-me reviews", async () => {
    await addUsers()
    await db.insert(songs).values({
      id: 10,
      songName: "Sky",
      releaseDate: "2026-06-12",
    })
    await db.insert(reviews).values([
      { userId: USER_IDS[0]!, songId: 10, rating: "5", text: "a" },
      { userId: USER_IDS[1]!, songId: 10, rating: "4", text: "b" },
      {
        userId: USER_IDS[2]!,
        songId: 10,
        rating: "4.5",
        text: "c",
        visibility: "followers",
      },
      {
        userId: USER_IDS[3]!,
        songId: 10,
        rating: "1",
        text: "d",
        visibility: "only_me",
      },
    ])

    const song = (await (await get("10")).json()) as Song

    expect(song.rating).toBe(4.5)
    expect(song.ratingCount).toBe(3)
  })
})
