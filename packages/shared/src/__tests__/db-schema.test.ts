import { randomUUID } from "node:crypto"

import { eq, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { afterAll, beforeEach, describe, expect, test } from "vitest"

import {
  accounts,
  albums,
  artists,
  blocks,
  follows,
  likes,
  listens,
  notifications,
  playlistSaves,
  playlistSongs,
  playlists,
  recentSearches,
  reviewDrafts,
  reviewLikes,
  reviews,
  sessions,
  songs,
  userInterests,
  users,
} from "../db/schema.js"

const CHECK_VIOLATION = "23514"
const UNIQUE_VIOLATION = "23505"

const db = drizzle(process.env.TEST_DATABASE_URL ?? "")

afterAll(async () => {
  await db.$client.end()
})

beforeEach(async () => {
  await db.execute(
    sql`truncate public.users, curated.songs, curated.albums, curated.artists cascade`
  )
})

async function expectRejected(query: Promise<unknown>, code: string) {
  await expect(query).rejects.toMatchObject({ cause: { code } })
}

async function addUser() {
  const [user] = await db
    .insert(users)
    .values({ email: `${randomUUID()}@example.com`, name: "Test User" })
    .returning()
  return user!
}

async function addSongAndAlbum() {
  const [song] = await db
    .insert(songs)
    .values({ songName: "Song", releaseDate: "2024-01-01" })
    .returning()
  const [album] = await db
    .insert(albums)
    .values({ albumName: "Album", releaseDate: "2024-01-01" })
    .returning()
  return { songId: song!.id, albumId: album!.id }
}

const SONG_OR_ALBUM_TABLES = [
  { name: "likes", table: likes, extra: {} },
  { name: "listens", table: listens, extra: {} },
  { name: "reviews", table: reviews, extra: { rating: "4.5", text: "Good" } },
  { name: "review_drafts", table: reviewDrafts, extra: {} },
] as const

describe.each(SONG_OR_ALBUM_TABLES)("$name", ({ table, extra }) => {
  test("rejects a row with no song and no album", async () => {
    const user = await addUser()
    await expectRejected(
      db.insert(table).values({ userId: user.id, ...extra }),
      CHECK_VIOLATION
    )
  })

  test("rejects a row with both a song and an album", async () => {
    const user = await addUser()
    const { songId, albumId } = await addSongAndAlbum()
    await expectRejected(
      db.insert(table).values({ userId: user.id, songId, albumId, ...extra }),
      CHECK_VIOLATION
    )
  })

  test("rejects a second row by one user for the same song or album", async () => {
    const user = await addUser()
    const { songId, albumId } = await addSongAndAlbum()
    await db.insert(table).values({ userId: user.id, songId, ...extra })
    await db.insert(table).values({ userId: user.id, albumId, ...extra })

    await expectRejected(
      db.insert(table).values({ userId: user.id, songId, ...extra }),
      UNIQUE_VIOLATION
    )
    await expectRejected(
      db.insert(table).values({ userId: user.id, albumId, ...extra }),
      UNIQUE_VIOLATION
    )
  })
})

describe("recent_searches", () => {
  test("accepts exactly one song, album, artist or playlist", async () => {
    const user = await addUser()
    const { songId } = await addSongAndAlbum()
    await db.insert(recentSearches).values({ userId: user.id, songId })
  })

  test("rejects a row with no target", async () => {
    const user = await addUser()
    await expectRejected(
      db.insert(recentSearches).values({ userId: user.id }),
      CHECK_VIOLATION
    )
  })

  test("rejects a row with two targets", async () => {
    const user = await addUser()
    const { songId } = await addSongAndAlbum()
    const [artist] = await db
      .insert(artists)
      .values({ name: "Artist" })
      .returning()
    await expectRejected(
      db
        .insert(recentSearches)
        .values({ userId: user.id, songId, artistId: artist!.id }),
      CHECK_VIOLATION
    )
  })
})

describe("rating", () => {
  test.each(["1", "2.5", "5"])("accepts %s", async (rating) => {
    const user = await addUser()
    const { songId } = await addSongAndAlbum()
    await db
      .insert(reviews)
      .values({ userId: user.id, songId, rating, text: "Good" })
  })

  test.each(["0.5", "5.5", "4.3"])("rejects %s", async (rating) => {
    const user = await addUser()
    const { songId } = await addSongAndAlbum()
    await expectRejected(
      db.insert(reviews).values({ userId: user.id, songId, rating, text: "x" }),
      CHECK_VIOLATION
    )
    await expectRejected(
      db.insert(reviewDrafts).values({ userId: user.id, songId, rating }),
      CHECK_VIOLATION
    )
  })
})

// Raw SQL, because the column types only allow known values.
describe("unknown values", () => {
  test("rejects an unknown visibility", async () => {
    const user = await addUser()
    const { songId } = await addSongAndAlbum()
    await expectRejected(
      db.execute(
        sql`insert into reviews (user_id, song_id, rating, text, visibility) values (${user.id}, ${songId}, 4, 'Good', 'friends')`
      ),
      CHECK_VIOLATION
    )
    await expectRejected(
      db.execute(
        sql`insert into review_drafts (user_id, song_id, visibility) values (${user.id}, ${songId}, 'friends')`
      ),
      CHECK_VIOLATION
    )
    await expectRejected(
      db.execute(
        sql`insert into playlists (user_id, name, visibility) values (${user.id}, 'Mix', 'friends')`
      ),
      CHECK_VIOLATION
    )
    await expectRejected(
      db.execute(
        sql`update users set visibility = 'friends' where id = ${user.id}`
      ),
      CHECK_VIOLATION
    )
  })

  test("rejects an unknown gender", async () => {
    const user = await addUser()
    await expectRejected(
      db.execute(sql`update users set gender = 'other' where id = ${user.id}`),
      CHECK_VIOLATION
    )
  })

  test("rejects an unknown language", async () => {
    const user = await addUser()
    await expectRejected(
      db.execute(sql`update users set language = 'fr' where id = ${user.id}`),
      CHECK_VIOLATION
    )
  })

  test("rejects an unknown notification type", async () => {
    const user = await addUser()
    const actor = await addUser()
    await expectRejected(
      db.execute(
        sql`insert into notifications (user_id, actor_id, type) values (${user.id}, ${actor.id}, 'mention')`
      ),
      CHECK_VIOLATION
    )
  })
})

describe("follows and blocks", () => {
  test("rejects a user who follows themselves", async () => {
    const user = await addUser()
    await expectRejected(
      db.insert(follows).values({ followerId: user.id, followedId: user.id }),
      CHECK_VIOLATION
    )
  })

  test("rejects a user who blocks themselves", async () => {
    const user = await addUser()
    await expectRejected(
      db.insert(blocks).values({ blockerId: user.id, blockedId: user.id }),
      CHECK_VIOLATION
    )
  })
})

test("deleting a user deletes all their rows", async () => {
  const user = await addUser()
  const other = await addUser()
  const { songId, albumId } = await addSongAndAlbum()

  await db
    .insert(sessions)
    .values({ userId: user.id, token: "t", expiresAt: new Date() })
  await db
    .insert(accounts)
    .values({ userId: user.id, providerId: "credential", accountId: user.id })
  await db.insert(userInterests).values({ userId: user.id, name: "Jazz" })
  await db.insert(follows).values([
    { followerId: user.id, followedId: other.id },
    { followerId: other.id, followedId: user.id },
  ])
  await db.insert(blocks).values([
    { blockerId: user.id, blockedId: other.id },
    { blockerId: other.id, blockedId: user.id },
  ])
  await db.insert(likes).values({ userId: user.id, songId })
  await db.insert(listens).values({ userId: user.id, albumId })
  const [review] = await db
    .insert(reviews)
    .values({ userId: user.id, songId, rating: "4", text: "Good" })
    .returning()
  await db.insert(reviewDrafts).values({ userId: user.id, albumId })
  const [playlist] = await db
    .insert(playlists)
    .values({ userId: user.id, name: "Mix" })
    .returning()
  await db
    .insert(playlistSongs)
    .values({ playlistId: playlist!.id, songId, position: 1 })
  await db.insert(reviewLikes).values([
    { userId: other.id, reviewId: review!.id },
    { userId: user.id, reviewId: review!.id },
  ])
  await db.insert(playlistSaves).values([
    { userId: other.id, playlistId: playlist!.id },
    { userId: user.id, playlistId: playlist!.id },
  ])
  await db.insert(notifications).values([
    { userId: user.id, actorId: other.id, type: "follow" },
    {
      userId: other.id,
      actorId: user.id,
      type: "review_like",
      reviewId: review!.id,
    },
  ])
  await db.insert(recentSearches).values([
    { userId: user.id, songId },
    { userId: other.id, playlistId: playlist!.id },
  ])

  await db.delete(users).where(eq(users.id, user.id))

  const tables = [
    sessions,
    accounts,
    userInterests,
    follows,
    blocks,
    likes,
    listens,
    reviews,
    reviewDrafts,
    reviewLikes,
    playlists,
    playlistSongs,
    playlistSaves,
    notifications,
    recentSearches,
  ]
  for (const table of tables) {
    expect(await db.$count(table)).toBe(0)
  }
  expect(await db.$count(users)).toBe(1)
})
