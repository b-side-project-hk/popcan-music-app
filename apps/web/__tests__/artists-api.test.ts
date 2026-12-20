import { afterAll, beforeEach, describe, expect, test } from "vitest"

import { GET } from "@/app/api/artists/route"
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
import type { ArtistsResponse } from "@workspace/shared/types"

const U1 = "00000000-0000-4000-8000-000000000001"
const U2 = "00000000-0000-4000-8000-000000000002"
const db = getDb()

async function clean() {
  await db.delete(likes)
  await db.delete(albumsSongs)
  await db.delete(songsArtistsRoles)
  await db.delete(songs)
  await db.delete(artists)
  await db.delete(roles)
  await db.delete(users)
}

async function getArtists() {
  const response = await GET()
  expect(response.status).toBe(200)
  return (await response.json()) as ArtistsResponse
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/artists", () => {
  test("is empty when there are no artists", async () => {
    expect(await getArtists()).toEqual({ artists: [] })
  })

  test("orders by likes, then songs, then ID, and counts only singers", async () => {
    await db.insert(roles).values([
      { id: 1, roleName: "singer" },
      { id: 2, roleName: "composer" },
    ])
    await db.insert(artists).values([
      { id: 1, name: "Amy" },
      { id: 2, name: "Ben" },
      { id: 3, name: "Cat" },
      { id: 4, name: "Dan" },
      { id: 5, name: "Eve" },
    ])
    await db.insert(songs).values([
      { id: 1, songName: "S1", releaseDate: "2024-01-01" },
      { id: 2, songName: "S2", releaseDate: "2024-01-01" },
      { id: 3, songName: "S3", releaseDate: "2024-01-01" },
    ])
    await db.insert(songsArtistsRoles).values([
      { songId: 1, artistId: 1, roleId: 1, workGroupIndex: 0 },
      { songId: 2, artistId: 2, roleId: 1, workGroupIndex: 0 },
      { songId: 3, artistId: 2, roleId: 1, workGroupIndex: 0 },
      { songId: 1, artistId: 3, roleId: 1, workGroupIndex: 1 },
      { songId: 1, artistId: 4, roleId: 2, workGroupIndex: 0 },
      { songId: 2, artistId: 4, roleId: 2, workGroupIndex: 0 },
      { songId: 3, artistId: 4, roleId: 2, workGroupIndex: 0 },
    ])
    await db.insert(users).values([
      { id: U1, name: "U1", email: "u1@example.com" },
      { id: U2, name: "U2", email: "u2@example.com" },
    ])
    await db.insert(likes).values([
      { userId: U1, songId: 1 },
      { userId: U2, songId: 1 },
      { userId: U1, songId: 2 },
    ])

    const { artists: rows } = await getArtists()

    // Amy and Cat: 2 likes, 1 song each, so lowest ID first.
    // Ben: 1 like. Dan wrote only, so is not listed.
    expect(rows.map((artist) => artist.name)).toEqual(["Amy", "Cat", "Ben"])
    expect(rows[0]).toEqual({ id: 1, name: "Amy", imageUrl: null })
  })

  test("returns at most 12 artists", async () => {
    await db.insert(roles).values({ id: 1, roleName: "singer" })
    await db.insert(songs).values({
      id: 1,
      songName: "S",
      releaseDate: "2024-01-01",
    })
    for (let id = 1; id <= 15; id++) {
      await db.insert(artists).values({ id, name: `A${id}` })
      await db
        .insert(songsArtistsRoles)
        .values({ songId: 1, artistId: id, roleId: 1, workGroupIndex: id })
    }
    expect((await getArtists()).artists).toHaveLength(12)
  })
})
