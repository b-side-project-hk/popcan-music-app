import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  albums,
  blocks,
  notifications,
  reviews,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type { NotificationsResponse } from "@workspace/shared/types"
import { GET } from "@/app/api/me/notifications/route"
import { PATCH as patchMe } from "@/app/api/me/route"
import { POST as markRead } from "@/app/api/me/notifications/read/route"
import * as likeRoute from "@/app/api/reviews/[id]/like/route"
import * as blockRoute from "@/app/api/users/[id]/block/route"
import * as followRoute from "@/app/api/users/[id]/follow/route"

vi.mock("@workspace/shared/auth/auth", () => ({ getCurrentUser: vi.fn() }))

const { getCurrentUser } = await import("@workspace/shared/auth/auth")

const SONG_ID = 930001
const ALBUM_ID = 930002
const DAY_MS = 24 * 60 * 60 * 1000

const db = getDb()

let amy = ""
let ben = ""

async function clean() {
  // Deleting users also deletes everything they made.
  await db.delete(users)
  await db.delete(songs)
  await db.delete(albums)
}

async function addUser(name: string): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({ email: `${name}@example.com`, name })
    .returning()
  return user!.id
}

function signIn(id: string | null) {
  vi.mocked(getCurrentUser).mockResolvedValue(
    id === null ? null : ({ id } as never)
  )
}

async function addReview(userId: string, target = { songId: SONG_ID }) {
  const [review] = await db
    .insert(reviews)
    .values({ userId, ...target, rating: "4.5", text: "Nice" })
    .returning()
  return review!.id
}

const request = (method: string, body?: string) =>
  new Request("http://localhost/", { method, body })

const params = (id: string) => ({ params: Promise.resolve({ id }) })

async function call(
  actor: string,
  handler: typeof followRoute.POST,
  method: string,
  id: string
) {
  signIn(actor)
  expect((await handler(request(method), params(id))).status).toBe(204)
}

const follow = (actor: string, id: string) =>
  call(actor, followRoute.POST, "POST", id)
const unfollow = (actor: string, id: string) =>
  call(actor, followRoute.DELETE, "DELETE", id)
const like = (actor: string, id: string) =>
  call(actor, likeRoute.POST, "POST", id)
const unlike = (actor: string, id: string) =>
  call(actor, likeRoute.DELETE, "DELETE", id)
const block = (actor: string, id: string) =>
  call(actor, blockRoute.POST, "POST", id)

async function list(userId: string) {
  signIn(userId)
  const res = await GET(request("GET"))
  expect(res.status).toBe(200)
  return ((await res.json()) as NotificationsResponse).notifications
}

async function read(userId: string | null, body: unknown) {
  signIn(userId)
  return (await markRead(request("POST", JSON.stringify(body)))).status
}

const stored = () => db.select().from(notifications)

// Ben's follow of Amy, made this many days ago.
async function addOld(days: number, isRead: boolean) {
  const [row] = await db
    .insert(notifications)
    .values({
      userId: amy,
      actorId: ben,
      type: "follow",
      isRead,
      createdAt: new Date(Date.now() - days * DAY_MS),
    })
    .returning()
  return row!.id
}

beforeEach(async () => {
  await clean()
  amy = await addUser("Amy")
  ben = await addUser("Ben")
  await db
    .insert(songs)
    .values({ id: SONG_ID, songName: "Sky", releaseDate: "2020-01-01" })
  await db
    .insert(albums)
    .values({ id: ALBUM_ID, albumName: "Sea", releaseDate: "2020-01-01" })
})

afterAll(clean)

describe("making notifications", () => {
  test("a follow makes one, however often it is sent", async () => {
    await Promise.all([follow(ben, amy), follow(ben, amy)])

    expect(await list(amy)).toEqual([
      {
        id: expect.any(String),
        type: "follow",
        user: { id: ben, name: "Ben", imageUrl: null },
        isRead: false,
        createdAt: expect.any(String),
      },
    ])
    expect(await list(ben)).toEqual([])
  })

  test("a like makes one that names the song or album", async () => {
    const songReview = await addReview(amy)
    const [albumReview] = await db
      .insert(reviews)
      .values({ userId: amy, albumId: ALBUM_ID, rating: "4", text: "Good" })
      .returning()
    await Promise.all([like(ben, songReview), like(ben, songReview)])
    await like(ben, albumReview!.id)

    const items = await list(amy)
    expect(items).toHaveLength(2)
    expect(
      items.map((item) => item.type === "review_like" && item.media)
    ).toEqual([
      {
        type: "album",
        id: ALBUM_ID,
        title: "Sea",
        artist: "",
        imageUrl: null,
      },
      {
        type: "song",
        id: SONG_ID,
        title: "Sky",
        artist: "",
        imageUrl: null,
      },
    ])
  })

  test("unfollowing and unliking remove only their own", async () => {
    const reviewId = await addReview(amy)
    const cat = await addUser("Cat")
    await follow(cat, amy)
    await like(cat, reviewId)

    for (let round = 0; round < 3; round++) {
      await follow(ben, amy)
      await like(ben, reviewId)
      expect(await stored()).toHaveLength(4)
      await unfollow(ben, amy)
      await unlike(ben, reviewId)
      expect(await stored()).toHaveLength(2)
    }
    expect((await list(amy)).map((item) => item.user.id)).toEqual([cat, cat])
  })

  test("none when the user turned notifications off", async () => {
    await db.update(users).set({ notificationsEnabled: false })
    await follow(ben, amy)
    await like(ben, await addReview(amy))
    expect(await stored()).toEqual([])
  })

  test("none after the user turns notifications off in settings", async () => {
    const cat = await addUser("Cat")
    await follow(ben, amy)

    signIn(amy)
    const body = JSON.stringify({ notificationsEnabled: false })
    expect((await patchMe(request("PATCH", body))).status).toBe(200)
    await like(ben, await addReview(amy))
    await follow(cat, amy)

    expect((await stored()).map((row) => row.type)).toEqual(["follow"])
  })

  test("none when users like their own review", async () => {
    await like(amy, await addReview(amy))
    expect(await stored()).toEqual([])
  })

  test("none for a like when either one blocked the other", async () => {
    const reviewId = await addReview(amy)
    for (const [blockerId, blockedId] of [
      [amy, ben],
      [ben, amy],
    ] as const) {
      await db.delete(blocks)
      await db.insert(blocks).values({ blockerId, blockedId })
      await like(ben, reviewId)
      expect(await stored()).toEqual([])
      await unlike(ben, reviewId)
    }
  })

  test("a block removes follow items and hides like items", async () => {
    await follow(ben, amy)
    await follow(amy, ben)
    await like(ben, await addReview(amy))

    await block(amy, ben)

    expect((await stored()).map((row) => row.type)).toEqual(["review_like"])
    expect(await list(amy)).toEqual([])
  })
})

describe("GET /api/me/notifications", () => {
  test("returns 401 when not signed in", async () => {
    signIn(null)
    expect((await GET(request("GET"))).status).toBe(401)
  })

  test("returns recent ones and older unread ones, newest first", async () => {
    const recentRead = await addOld(4, true)
    const oldUnread = await addOld(30, false)
    const recentUnread = await addOld(1, false)
    await addOld(6, true)

    expect((await list(amy)).map((item) => [item.id, item.isRead])).toEqual([
      [recentUnread, false],
      [recentRead, true],
      [oldUnread, false],
    ])
  })
})

describe("POST /api/me/notifications/read", () => {
  test("returns 401 when not signed in", async () => {
    expect(await read(null, { ids: [] })).toBe(401)
  })

  test("returns 400 for invalid input", async () => {
    for (const body of [{}, { ids: "n1" }, { ids: ["n1"] }, null]) {
      expect(await read(amy, body)).toBe(400)
    }
    signIn(amy)
    expect((await markRead(request("POST", "{"))).status).toBe(400)
  })

  test("marks only the listed ones", async () => {
    const shown = await addOld(2, false)
    const newer = await addOld(1, false)

    expect(await read(amy, { ids: [shown] })).toBe(204)
    expect(await read(amy, { ids: [] })).toBe(204)

    expect((await list(amy)).map((item) => [item.id, item.isRead])).toEqual([
      [newer, false],
      [shown, true],
    ])
  })

  test("never changes another user's notifications", async () => {
    const amys = await addOld(1, false)

    expect(await read(ben, { ids: [amys] })).toBe(204)

    expect((await stored())[0]!.isRead).toBe(false)
  })
})
