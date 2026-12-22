import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  albums,
  blocks,
  follows,
  likes,
  listens,
  playlists,
  reviewLikes,
  reviews,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type { FeedResponse, Visibility } from "@workspace/shared/types"
import { GET } from "@/app/api/me/feed/route"

vi.mock("@workspace/shared/auth/auth", () => ({ getCurrentUser: vi.fn() }))

const { getCurrentUser } = await import("@workspace/shared/auth/auth")

const SONG_ID = 920001
const ALBUM_ID = 920002
const SONG_IDS = Array.from({ length: 30 }, (_, index) => 920100 + index)

const db = getDb()

async function clean() {
  // Deleting users also deletes everything they made.
  await db.delete(users)
  await db.delete(songs)
  await db.delete(albums)
}

async function addUser(
  name: string,
  visibility: Visibility = "public"
): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({ email: `${name}@example.com`, name, visibility })
    .returning()
  return user!.id
}

// A higher minute is newer.
const at = (minute: number) => new Date(Date.UTC(2026, 0, 1, 0, minute))

let viewer = ""

async function follow(follower: string, followed: string, minute = 0) {
  await db.insert(follows).values({
    followerId: follower,
    followedId: followed,
    createdAt: at(minute),
  })
}

// The viewer's follow of this member is not a feed item: it is the viewer's.
async function addFollowed(name: string, visibility?: Visibility) {
  const id = await addUser(name, visibility)
  await follow(viewer, id)
  return id
}

async function addReview(
  userId: string,
  visibility: Visibility = "public",
  songId = SONG_ID,
  createdAt = at(1)
): Promise<string> {
  const [review] = await db
    .insert(reviews)
    .values({
      userId,
      songId,
      rating: "4.5",
      text: "Nice",
      visibility,
      createdAt,
    })
    .returning()
  return review!.id
}

async function addPlaylist(userId: string, visibility: Visibility = "public") {
  const [playlist] = await db
    .insert(playlists)
    .values({
      userId,
      name: `${visibility} list`,
      visibility,
      createdAt: at(2),
    })
    .returning()
  return playlist!.id
}

function get(query = "") {
  return GET(new Request(`http://localhost/api/me/feed?${query}`))
}

async function feed(before?: string): Promise<FeedResponse> {
  const res = await get(before ? `before=${encodeURIComponent(before)}` : "")
  expect(res.status).toBe(200)
  return res.json()
}

const kinds = async () =>
  (await feed()).items.map((item) => `${item.user.name} ${item.type}`).sort()

beforeEach(async () => {
  await clean()
  viewer = await addUser("Viewer")
  vi.mocked(getCurrentUser).mockResolvedValue({ id: viewer } as never)
  await db.insert(songs).values(
    [SONG_ID, ...SONG_IDS].map((id) => ({
      id,
      songName: `Song ${id}`,
      releaseDate: "2020-01-01",
    }))
  )
  await db
    .insert(albums)
    .values({ id: ALBUM_ID, albumName: "Sky", releaseDate: "2020-01-01" })
})

afterAll(clean)

describe("GET /api/me/feed", () => {
  test("returns 401 when not signed in", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    expect((await get()).status).toBe(401)
  })

  test("returns 400 for an invalid time", async () => {
    for (const before of ["yesterday", "", "2026-13-01T00:00:00Z"]) {
      expect((await get(`before=${before}`)).status).toBe(400)
    }
  })

  test("returns each kind in the documented shape, newest first", async () => {
    const ben = await addFollowed("Ben")
    const cat = await addUser("Cat")
    const reviewId = await addReview(ben)
    await db.insert(reviewLikes).values({ userId: viewer, reviewId })
    const playlistId = await addPlaylist(ben)
    await db
      .insert(likes)
      .values({ userId: ben, albumId: ALBUM_ID, createdAt: at(3) })
    await db
      .insert(listens)
      .values({ userId: ben, songId: SONG_ID, createdAt: at(4) })
    await follow(ben, cat, 5)

    const user = { id: ben, name: "Ben", imageUrl: null }
    const song = {
      type: "song",
      id: SONG_ID,
      title: `Song ${SONG_ID}`,
      artist: "",
      imageUrl: null,
    }
    const body = await feed()
    expect(body.hasMore).toBe(false)
    expect(body.items).toEqual([
      {
        type: "follow",
        user,
        createdAt: at(5).toISOString(),
        followed: { id: cat, name: "Cat", imageUrl: null },
      },
      { type: "listen", user, createdAt: at(4).toISOString(), media: song },
      {
        type: "like",
        user,
        createdAt: at(3).toISOString(),
        media: { ...song, type: "album", id: ALBUM_ID, title: "Sky" },
      },
      {
        type: "playlist",
        user,
        createdAt: at(2).toISOString(),
        playlist: { id: playlistId, name: "public list" },
      },
      {
        type: "review",
        user,
        createdAt: at(1).toISOString(),
        media: song,
        review: {
          id: reviewId,
          rating: 4.5,
          text: "Nice",
          likeCount: 1,
          isLiked: true,
        },
      },
    ])
  })

  test("leaves out people the user does not follow, and the user", async () => {
    const stranger = await addUser("Stranger")
    await addReview(stranger)
    await addReview(viewer)
    await addPlaylist(stranger)
    await db.insert(likes).values({ userId: stranger, songId: SONG_ID })
    await follow(stranger, viewer)
    expect((await feed()).items).toEqual([])
  })

  test("reviews and playlists follow their own visibility", async () => {
    // A private profile does not hide them.
    const open = await addFollowed("Open", "only_me")
    const fans = await addFollowed("Fans", "only_me")
    const hidden = await addFollowed("Hidden")
    for (const [id, visibility] of [
      [open, "public"],
      [fans, "followers"],
      [hidden, "only_me"],
    ] as const) {
      await addReview(id, visibility)
      await addPlaylist(id, visibility)
    }
    expect(await kinds()).toEqual([
      "Fans playlist",
      "Fans review",
      "Open playlist",
      "Open review",
    ])
  })

  test("likes, listens and follows follow the profile visibility", async () => {
    const target = await addUser("Target", "only_me")
    for (const [name, visibility] of [
      ["Open", "public"],
      ["Fans", "followers"],
      ["Hidden", "only_me"],
    ] as const) {
      const id = await addFollowed(name, visibility)
      await db.insert(likes).values({ userId: id, songId: SONG_ID })
      await db.insert(listens).values({ userId: id, albumId: ALBUM_ID })
      await follow(id, target)
    }
    expect(await kinds()).toEqual([
      "Fans follow",
      "Fans like",
      "Fans listen",
      "Open follow",
      "Open like",
      "Open listen",
    ])
  })

  test("shows nothing from or about blocked people", async () => {
    const ben = await addFollowed("Ben")
    const blocked = await addUser("Blocked")
    const blocker = await addUser("Blocker")
    await db.insert(blocks).values([
      { blockerId: viewer, blockedId: blocked },
      { blockerId: blocker, blockedId: viewer },
    ])
    await follow(ben, blocked, 1)
    await follow(ben, blocker, 2)
    // A block removes follows. These stay here to check the filter itself.
    for (const id of [blocked, blocker]) {
      await follow(viewer, id)
      await addReview(id)
      await addPlaylist(id)
      await db.insert(likes).values({ userId: id, songId: SONG_ID })
      await db.insert(listens).values({ userId: id, songId: SONG_ID })
    }
    expect((await feed()).items).toEqual([])
  })

  test("loads 20 more, with no item missing or twice", async () => {
    const ben = await addFollowed("Ben")
    for (const [index, songId] of SONG_IDS.entries()) {
      await addReview(ben, "public", songId, at(index))
    }

    const first = await feed()
    expect(first.items).toHaveLength(20)
    expect(first.hasMore).toBe(true)
    const second = await feed(first.items.at(-1)!.createdAt)
    expect(second.items).toHaveLength(10)
    expect(second.hasMore).toBe(false)
    const times = [...first.items, ...second.items].map((i) => i.createdAt)
    expect(times).toEqual(SONG_IDS.map((_, i) => at(i).toISOString()).reverse())
  })

  test("returns all items that share the last time in one answer", async () => {
    const ben = await addFollowed("Ben")
    // Numbers 18 to 22 come after 18 newer items.
    for (const [index, songId] of SONG_IDS.entries()) {
      const minute = index < 18 ? 59 - index : 29 - index
      await db
        .insert(listens)
        .values({ userId: ben, songId, createdAt: at(minute) })
    }
    // They differ only below a millisecond, which a Date cannot hold.
    await db.$client.query(
      `update public.listens
        set created_at = timestamptz '2026-01-01 00:30:00.123Z'
          + (song_id - $1) * interval '1 microsecond'
        where song_id between $1 and $2`,
      [SONG_IDS[18], SONG_IDS[22]]
    )

    const first = await feed()
    expect(first.items).toHaveLength(23)
    expect(first.hasMore).toBe(true)
    const second = await feed(first.items.at(-1)!.createdAt)
    expect(second.items).toHaveLength(7)
    expect(second.hasMore).toBe(false)
    const ids = [...first.items, ...second.items].map((item) =>
      "media" in item ? item.media.id : 0
    )
    expect(new Set(ids).size).toBe(SONG_IDS.length)
  })
})
