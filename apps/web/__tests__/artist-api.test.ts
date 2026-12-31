import { afterAll, beforeEach, describe, expect, test } from "vitest"

import { GET } from "@/app/api/artists/[id]/route"
import { getDb } from "@workspace/shared/db/client"
import {
  artists,
  roles,
  songs,
  songsArtistsRoles,
} from "@workspace/shared/db/schema"
import type { Artist } from "@workspace/shared/types"

const db = getDb()
const ROLE_NAMES = [
  "singer",
  "composer",
  "lyricist",
  "rap_lyricist",
  "producer",
  "arranger",
  "featuring",
]

async function get(id: string) {
  return GET(new Request(`http://localhost/api/artists/${id}`), {
    params: Promise.resolve({ id }),
  })
}

async function clean() {
  await db.delete(songsArtistsRoles)
  await db.delete(roles)
  await db.delete(songs)
  await db.delete(artists)
}

beforeEach(clean)
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/artists/:id", () => {
  test("returns 404 for an unknown ID and an ID that is not a number", async () => {
    expect((await get("999")).status).toBe(404)
    expect((await get("abc")).status).toBe(404)
    expect((await get("99999999999")).status).toBe(404)
  })

  test("returns roles in order with counts, newest song first", async () => {
    await db.insert(artists).values({ id: 1, name: "Amy", description: "Hi" })
    await db
      .insert(roles)
      .values(
        ROLE_NAMES.map((roleName, index) => ({ id: index + 1, roleName }))
      )
    await db.insert(songs).values([
      { id: 10, songName: "Old", releaseDate: "2025-01-01" },
      { id: 11, songName: "New", releaseDate: "2026-01-01" },
    ])
    await db.insert(songsArtistsRoles).values([
      { songId: 10, artistId: 1, roleId: 1 },
      { songId: 11, artistId: 1, roleId: 1 },
      { songId: 11, artistId: 1, roleId: 6 },
      { songId: 11, artistId: 1, roleId: 3 },
      { songId: 11, artistId: 1, roleId: 4 },
      { songId: 10, artistId: 1, roleId: 2 },
    ])

    const artist = (await (await get("1")).json()) as Artist

    expect(artist.description).toBe("Hi")
    expect(artist.roles.map(({ role, count }) => [role, count])).toEqual([
      ["Vocal", 2],
      ["Composer", 1],
      ["Lyricist", 1],
      ["Arranger", 1],
    ])
    expect(artist.roles[0]!.songs.map((song) => song.title)).toEqual([
      "New",
      "Old",
    ])
    expect(artist.crossoverArtists).toEqual([])
  })

  test("lists up to 12 crossover artists, most shared songs first", async () => {
    await db.insert(artists).values(
      Array.from({ length: 14 }, (_, index) => ({
        id: index + 1,
        name: `Artist ${index + 1}`,
      }))
    )
    await db.insert(roles).values({ id: 1, roleName: "singer" })
    await db.insert(songs).values([
      { id: 10, songName: "A", releaseDate: "2026-01-01" },
      { id: 11, songName: "B", releaseDate: "2026-01-02" },
    ])
    await db.insert(songsArtistsRoles).values([
      { songId: 10, artistId: 1, roleId: 1 },
      { songId: 11, artistId: 1, roleId: 1 },
      ...Array.from({ length: 13 }, (_, index) => ({
        songId: 10,
        artistId: index + 2,
        roleId: 1,
      })),
      { songId: 11, artistId: 14, roleId: 1 },
    ])

    const artist = (await (await get("1")).json()) as Artist

    expect(artist.crossoverArtists).toHaveLength(12)
    expect(artist.crossoverArtists[0]).toMatchObject({ id: 14, workCount: 2 })
    expect(artist.crossoverArtists[1]).toMatchObject({ id: 2, workCount: 1 })
    expect(artist.crossoverArtists.map((a) => a.id)).not.toContain(1)
  })

  test("counts a song once when the artist is lyricist and rap lyricist", async () => {
    await db.insert(artists).values({ id: 1, name: "Amy" })
    await db
      .insert(roles)
      .values(
        ROLE_NAMES.map((roleName, index) => ({ id: index + 1, roleName }))
      )
    await db
      .insert(songs)
      .values({ id: 10, songName: "A", releaseDate: "2026-01-01" })
    await db.insert(songsArtistsRoles).values([
      { songId: 10, artistId: 1, roleId: 3 },
      { songId: 10, artistId: 1, roleId: 4 },
    ])

    const artist = (await (await get("1")).json()) as Artist

    expect(artist.roles).toHaveLength(1)
    expect(artist.roles[0]!.count).toBe(1)
  })
})
