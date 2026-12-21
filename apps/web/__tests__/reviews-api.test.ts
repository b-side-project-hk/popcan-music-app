import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  albums,
  follows,
  rateLimits,
  reviewDrafts,
  reviewLikes,
  reviews,
  sessions,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type {
  Album,
  ReviewsResponse,
  Song,
  UserDraft,
  UserReviewsResponse,
  Visibility,
} from "@workspace/shared/types"

const ORIGIN = "http://localhost:3000"
const PASSWORD = "correct horse battery"
const MISSING_ID = "00000000-0000-4000-8000-000000000000"

vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const reviewsRoute = await import("@/app/api/reviews/route")
const reviewRoute = await import("@/app/api/reviews/[id]/route")
const likeRoute = await import("@/app/api/reviews/[id]/like/route")
const myReviewsRoute = await import("@/app/api/me/reviews/route")
const draftsRoute = await import("@/app/api/me/drafts/route")
const draftRoute = await import("@/app/api/me/drafts/[id]/route")
const songRoute = await import("@/app/api/songs/[id]/route")
const albumRoute = await import("@/app/api/albums/[id]/route")

const db = getDb()

type Member = { id: string; cookie: string }

async function clean() {
  // Deleting users also deletes their reviews, drafts, likes and follows.
  await db.delete(rateLimits)
  await db.delete(sessions)
  await db.delete(accounts)
  await db.delete(users)
  await db.delete(albums)
  await db.delete(songs)
}

async function addUser(name: string): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({ email: `${name}@example.com`, name })
    .returning()
  return user!.id
}

async function signIn(name: string): Promise<Member> {
  const id = await addUser(name)
  await db.insert(accounts).values({
    userId: id,
    providerId: "credential",
    accountId: id,
    password: await hashPassword(PASSWORD),
  })
  const res = await handleAuthRequest(
    new Request(`${ORIGIN}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify({
        email: `${name}@example.com`,
        password: PASSWORD,
      }),
    })
  )
  const cookie = res.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ")
  return { id, cookie }
}

function request(cookie: string, path: string, method = "GET", body?: unknown) {
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: { cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

const params = (id: string) => ({ params: Promise.resolve({ id }) })

const create = (cookie: string, body: unknown) =>
  reviewsRoute.POST(request(cookie, "/api/reviews", "POST", body))

const update = (cookie: string, id: string, body: unknown) =>
  reviewRoute.PATCH(request(cookie, "/", "PATCH", body), params(id))

const remove = (cookie: string, id: string) =>
  reviewRoute.DELETE(request(cookie, "/", "DELETE"), params(id))

const like = (cookie: string, id: string) =>
  likeRoute.POST(request(cookie, "/", "POST"), params(id))

const unlike = (cookie: string, id: string) =>
  likeRoute.DELETE(request(cookie, "/", "DELETE"), params(id))

const putDraft = (cookie: string, body: unknown) =>
  draftsRoute.PUT(request(cookie, "/api/me/drafts", "PUT", body))

const removeDraft = (cookie: string, id: string) =>
  draftRoute.DELETE(request(cookie, "/", "DELETE"), params(id))

async function myDrafts(cookie: string) {
  const res = await draftsRoute.GET(request(cookie, "/api/me/drafts"))
  expect(res.status).toBe(200)
  return ((await res.json()) as { drafts: UserDraft[] }).drafts
}

async function list(cookie: string, query = "songId=1") {
  const res = await reviewsRoute.GET(request(cookie, `/api/reviews?${query}`))
  expect(res.status).toBe(200)
  return (await res.json()) as ReviewsResponse
}

async function mine(cookie: string, query = "") {
  const res = await myReviewsRoute.GET(
    request(cookie, `/api/me/reviews?${query}`)
  )
  expect(res.status).toBe(200)
  return (await res.json()) as UserReviewsResponse
}

const ids = (data: { reviews: { id: string }[] }) =>
  data.reviews.map((review) => review.id)

async function addReview(
  userId: string,
  values: Partial<typeof reviews.$inferInsert> = {}
): Promise<string> {
  const [review] = await db
    .insert(reviews)
    .values({ userId, songId: 1, rating: "4", text: "Nice", ...values })
    .returning()
  return review!.id
}

const GOOD = { songId: 1, rating: 4.5, text: "Nice", visibility: "public" }

beforeEach(async () => {
  await clean()
  await db
    .insert(songs)
    .values({ id: 1, songName: "Sky", releaseDate: "2026-06-12" })
  await db
    .insert(albums)
    .values({ id: 1, albumName: "Blue", releaseDate: "2026-06-12" })
})
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("POST /api/reviews", () => {
  test("returns 201, trims the text and deletes only that draft", async () => {
    const amy = await signIn("amy")
    const bobId = await addUser("bob")
    await db.insert(reviewDrafts).values([
      { userId: amy.id, songId: 1 },
      { userId: amy.id, albumId: 1 },
      { userId: bobId, songId: 1 },
    ])

    const res = await create(amy.cookie, { ...GOOD, text: "  Nice  " })

    expect(res.status).toBe(201)
    const { id } = (await res.json()) as { id: string }
    const [saved] = await db.select().from(reviews)
    expect(saved).toMatchObject({ id, rating: "4.5", text: "Nice" })
    const drafts = await db.select().from(reviewDrafts)
    expect(drafts.map((d) => [d.userId, d.songId, d.albumId]).sort()).toEqual(
      [
        [amy.id, null, 1],
        [bobId, 1, null],
      ].sort()
    )

    const album = await create(amy.cookie, {
      albumId: 1,
      rating: 1,
      text: "a".repeat(2000),
    })
    expect(album.status).toBe(201)
    expect(await db.select().from(reviewDrafts)).toHaveLength(1)
  })

  test("returns 400 for a bad rating, text or target", async () => {
    const { cookie } = await signIn("amy")

    for (const body of [
      null,
      { songId: 1, text: "Nice" },
      { songId: 1, rating: 4 },
      { ...GOOD, rating: 0.5 },
      { ...GOOD, rating: 5.5 },
      { ...GOOD, rating: 4.2 },
      { ...GOOD, rating: "4" },
      { ...GOOD, text: "   " },
      { ...GOOD, text: "a".repeat(2001) },
      { ...GOOD, visibility: "private" },
      { ...GOOD, albumId: 1 },
      { rating: 4, text: "Nice" },
    ]) {
      expect((await create(cookie, body)).status).toBe(400)
    }
    expect(await db.select().from(reviews)).toHaveLength(0)
  })

  test("returns 401 when signed out", async () => {
    expect((await create("", GOOD)).status).toBe(401)
  })

  test("returns 404 for an unknown song or album", async () => {
    const { cookie } = await signIn("amy")
    const content = { rating: 4, text: "Nice" }

    expect((await create(cookie, { ...content, songId: 9 })).status).toBe(404)
    expect((await create(cookie, { ...content, albumId: 9 })).status).toBe(404)
  })

  test("returns 409 for a second review and keeps the draft", async () => {
    const amy = await signIn("amy")
    for (const target of [{ songId: 1 }, { albumId: 1 }]) {
      const body = { ...target, rating: 4, text: "Nice" }
      expect((await create(amy.cookie, body)).status).toBe(201)
      await db.insert(reviewDrafts).values({ userId: amy.id, ...target })
      expect((await create(amy.cookie, body)).status).toBe(409)
    }
    expect(await db.select().from(reviews)).toHaveLength(2)
    expect(await db.select().from(reviewDrafts)).toHaveLength(2)
  })
})

describe("PATCH and DELETE /api/reviews/:id", () => {
  test("returns 200 with the changed review and 204 on delete", async () => {
    const amy = await signIn("amy")
    const id = await addReview(amy.id)

    const res = await update(amy.cookie, id, {
      rating: 5,
      text: " Very nice ",
    })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      id,
      rating: 5,
      text: "Very nice",
      visibility: "public",
    })
    const hidden = await update(amy.cookie, id, { visibility: "only_me" })
    expect(await hidden.json()).toMatchObject({ visibility: "only_me" })

    expect((await remove(amy.cookie, id)).status).toBe(204)
    expect(await db.select().from(reviews)).toHaveLength(0)
  })

  test("returns 400 for invalid input", async () => {
    const amy = await signIn("amy")
    const id = await addReview(amy.id)

    for (const body of [
      null,
      {},
      { rating: 6 },
      { text: " " },
      { songId: 1 },
    ]) {
      expect((await update(amy.cookie, id, body)).status).toBe(400)
    }
  })

  test("returns 401, 403 and 404", async () => {
    const amy = await signIn("amy")
    const bob = await signIn("bob")
    const open = await addReview(amy.id)
    const hidden = await addReview(amy.id, {
      songId: null,
      albumId: 1,
      visibility: "only_me",
    })
    const body = { rating: 1 }

    expect((await update("", open, body)).status).toBe(401)
    expect((await remove("", open)).status).toBe(401)
    expect((await update(bob.cookie, open, body)).status).toBe(403)
    expect((await remove(bob.cookie, open)).status).toBe(403)
    for (const id of [hidden, MISSING_ID, "abc"]) {
      expect((await update(bob.cookie, id, body)).status).toBe(404)
      expect((await remove(bob.cookie, id)).status).toBe(404)
    }
    const saved = await db.select().from(reviews)
    expect(saved.map((review) => review.rating)).toEqual(["4.0", "4.0"])
  })
})

describe("POST and DELETE /api/reviews/:id/like", () => {
  test("returns 204, also when sent twice and for an own review", async () => {
    const amy = await signIn("amy")
    const id = await addReview(amy.id)

    expect((await like(amy.cookie, id)).status).toBe(204)
    expect((await like(amy.cookie, id)).status).toBe(204)
    expect(await db.select().from(reviewLikes)).toHaveLength(1)

    expect((await unlike(amy.cookie, id)).status).toBe(204)
    expect((await unlike(amy.cookie, id)).status).toBe(204)
    expect((await unlike(amy.cookie, "abc")).status).toBe(204)
    expect(await db.select().from(reviewLikes)).toHaveLength(0)
  })

  test("returns 401 when signed out and 404 for a missing review", async () => {
    const amy = await signIn("amy")
    const id = await addReview(amy.id)

    expect((await like("", id)).status).toBe(401)
    expect((await unlike("", id)).status).toBe(401)
    expect((await like(amy.cookie, MISSING_ID)).status).toBe(404)
    expect((await like(amy.cookie, "abc")).status).toBe(404)
  })
})

describe.each<[Visibility, boolean, boolean, boolean, boolean]>([
  // visibility, writer, follower, other user, signed out
  ["public", true, true, true, true],
  ["followers", true, true, false, false],
  ["only_me", true, false, false, false],
])("a %s review", (visibility, ...expected) => {
  test("is shown and liked only by people who may see it", async () => {
    const writer = await signIn("writer")
    const follower = await signIn("follower")
    const other = await signIn("other")
    // The writer following someone does not let that person in.
    await db.insert(follows).values([
      { followerId: follower.id, followedId: writer.id },
      { followerId: writer.id, followedId: other.id },
    ])
    const id = await addReview(writer.id, { visibility })
    const cookies = [writer.cookie, follower.cookie, other.cookie, ""]

    for (const [index, cookie] of cookies.entries()) {
      const allowed = expected[index]!
      expect(ids(await list(cookie))).toEqual(allowed ? [id] : [])
      const status = cookie === "" ? 401 : allowed ? 204 : 404
      expect((await like(cookie, id)).status).toBe(status)
    }
  })

  test("leaves the Liked list when it may no longer be seen", async () => {
    const writer = await signIn("writer")
    const follower = await signIn("follower")
    const other = await signIn("other")
    await db
      .insert(follows)
      .values({ followerId: follower.id, followedId: writer.id })
    const id = await addReview(writer.id, { visibility })
    await db.insert(reviewLikes).values([
      { userId: follower.id, reviewId: id },
      { userId: other.id, reviewId: id },
    ])

    const [, seenByFollower, seenByOther] = expected
    expect(ids(await mine(follower.cookie, "type=liked"))).toEqual(
      seenByFollower ? [id] : []
    )
    expect(ids(await mine(other.cookie, "type=liked"))).toEqual(
      seenByOther ? [id] : []
    )
    expect(ids(await mine(writer.cookie))).toEqual([id])
  })
})

describe("GET /api/reviews", () => {
  test("returns 400 without exactly one ID or for a bad filter", async () => {
    for (const query of [
      "",
      "songId=1&albumId=1",
      "songId=abc",
      "songId=1&sort=oldest",
      "songId=1&page=0",
    ]) {
      const res = await reviewsRoute.GET(request("", `/api/reviews?${query}`))
      expect(res.status).toBe(400)
    }
  })

  test("returns the writer, the likes and the viewer's own like", async () => {
    const amy = await signIn("amy")
    const bobId = await addUser("bob")
    const id = await addReview(bobId, {
      songId: null,
      albumId: 1,
      rating: "4.5",
      createdAt: new Date("2026-12-19T08:00:00Z"),
    })
    await db.insert(reviewLikes).values({ userId: amy.id, reviewId: id })
    const review = {
      id,
      user: { id: bobId, name: "bob", imageUrl: null },
      rating: 4.5,
      text: "Nice",
      likeCount: 1,
      isLiked: true,
      createdAt: "2026-12-19T08:00:00.000Z",
    }

    expect(await list(amy.cookie, "albumId=1")).toEqual({
      reviews: [review],
      hasMore: false,
    })
    expect((await list("", "albumId=1")).reviews[0]!.isLiked).toBe(false)
    expect((await list("", "songId=1")).reviews).toEqual([])
  })

  test("sorts by likes or date and returns 12 per page", async () => {
    const writers: string[] = []
    for (let n = 0; n < 13; n++) writers.push(await addUser(`w${n}`))
    const made: string[] = []
    for (const [n, userId] of writers.entries()) {
      const createdAt = new Date(Date.UTC(2026, 0, n + 1))
      made.push(await addReview(userId, { createdAt }))
    }
    // The oldest review gets 2 likes and the next one gets 1.
    await db.insert(reviewLikes).values([
      { userId: writers[0]!, reviewId: made[0]! },
      { userId: writers[1]!, reviewId: made[0]! },
      { userId: writers[0]!, reviewId: made[1]! },
    ])
    const newest = [...made].reverse()

    const first = await list("")
    const second = await list("", "songId=1&page=2")
    expect([first.reviews.length, first.hasMore]).toEqual([12, true])
    expect([second.reviews.length, second.hasMore]).toEqual([1, false])
    expect([...ids(first), ...ids(second)]).toEqual([
      made[0],
      made[1],
      ...newest.slice(0, 11),
    ])
    expect(ids(await list("", "songId=1&sort=newest"))).toEqual(
      newest.slice(0, 12)
    )
  })
})

describe("GET /api/me/reviews", () => {
  test("returns 401 when signed out and 400 for a bad filter", async () => {
    const signedOut = await myReviewsRoute.GET(request("", "/api/me/reviews"))
    expect(signedOut.status).toBe(401)

    const { cookie } = await signIn("amy")
    for (const query of ["type=draft", "sort=oldest", "page=0"]) {
      const res = await myReviewsRoute.GET(
        request(cookie, `/api/me/reviews?${query}`)
      )
      expect(res.status).toBe(400)
    }
  })

  test("returns written or liked reviews with their song or album", async () => {
    const amy = await signIn("amy")
    const bobId = await addUser("bob")
    const own = await addReview(amy.id, {
      visibility: "only_me",
      createdAt: new Date("2026-01-01"),
    })
    const ownAlbum = await addReview(amy.id, {
      songId: null,
      albumId: 1,
      createdAt: new Date("2026-02-01"),
    })
    const bobs = await addReview(bobId)
    await db.insert(reviewLikes).values([
      { userId: amy.id, reviewId: bobs },
      { userId: amy.id, reviewId: own },
    ])

    const written = await mine(amy.cookie)
    expect(ids(written)).toEqual([own, ownAlbum])
    expect(written.reviews[0]).toEqual({
      id: own,
      media: {
        type: "song",
        id: 1,
        title: "Sky",
        artist: "",
        imageUrl: null,
      },
      user: { id: amy.id, name: "amy" },
      rating: 4,
      text: "Nice",
      visibility: "only_me",
      likeCount: 1,
    })
    expect(written.reviews[1]!.media).toMatchObject({
      type: "album",
      title: "Blue",
    })
    expect(ids(await mine(amy.cookie, "sort=newest"))).toEqual([ownAlbum, own])
    expect(ids(await mine(amy.cookie, "type=liked"))).toEqual([bobs])
  })

  test("returns 12 reviews per page", async () => {
    const amy = await signIn("amy")
    const songIds = Array.from({ length: 13 }, (_, index) => index + 2)
    await db
      .insert(songs)
      .values(
        songIds.map((id) => ({ id, songName: "x", releaseDate: "2026-01-01" }))
      )
    for (const songId of songIds) await addReview(amy.id, { songId })

    const first = await mine(amy.cookie)
    const second = await mine(amy.cookie, "page=2")
    expect([first.reviews.length, first.hasMore]).toEqual([12, true])
    expect([second.reviews.length, second.hasMore]).toEqual([1, false])
    expect(new Set([...ids(first), ...ids(second)]).size).toBe(13)
  })
})

describe("myReview", () => {
  test("is the signed-in user's own review of the song or album", async () => {
    const amy = await signIn("amy")
    const bob = await signIn("bob")
    const songReview = await addReview(amy.id, { visibility: "only_me" })
    const albumReview = await addReview(amy.id, {
      songId: null,
      albumId: 1,
      rating: "2.5",
    })

    async function read(cookie: string) {
      const song = await songRoute.GET(request(cookie, "/"), params("1"))
      const album = await albumRoute.GET(request(cookie, "/"), params("1"))
      return [
        ((await song.json()) as Song).myReview,
        ((await album.json()) as Album).myReview,
      ]
    }

    expect(await read(amy.cookie)).toEqual([
      { id: songReview, rating: 4, text: "Nice", visibility: "only_me" },
      { id: albumReview, rating: 2.5, text: "Nice", visibility: "public" },
    ])
    expect(await read(bob.cookie)).toEqual([null, null])
    expect(await read("")).toEqual([null, null])
  })
})

describe("drafts", () => {
  test("PUT keeps one draft per song or album and GET lists them", async () => {
    const { cookie } = await signIn("amy")

    const first = await putDraft(cookie, { songId: 1, text: "  Nice  " })
    expect(first.status).toBe(200)
    const saved = (await first.json()) as { id: string; updatedAt: string }
    expect(Date.parse(saved.updatedAt)).not.toBeNaN()
    await putDraft(cookie, { albumId: 1, rating: 3.5, text: null })
    const again = await putDraft(cookie, {
      songId: 1,
      rating: 4.5,
      text: "",
      visibility: "only_me",
    })
    expect(((await again.json()) as { id: string }).id).toBe(saved.id)

    expect(await myDrafts(cookie)).toEqual([
      {
        id: saved.id,
        media: {
          type: "song",
          id: 1,
          title: "Sky",
          artist: "",
          imageUrl: null,
        },
        rating: 4.5,
        text: null,
        visibility: "only_me",
        updatedAt: expect.any(String),
      },
      expect.objectContaining({
        media: expect.objectContaining({ type: "album", title: "Blue" }),
        rating: 3.5,
        visibility: "public",
      }),
    ])
  })

  test("PUT returns 400, 401 and 404", async () => {
    const { cookie } = await signIn("amy")

    for (const body of [
      null,
      { songId: 1 },
      { songId: 1, rating: null, text: "  " },
      { songId: 1, rating: 4.2 },
      { songId: 1, text: "a".repeat(2001) },
      { songId: 1, albumId: 1, rating: 4 },
    ]) {
      expect((await putDraft(cookie, body)).status).toBe(400)
    }
    expect((await putDraft("", { songId: 1, rating: 4 })).status).toBe(401)
    expect((await putDraft(cookie, { songId: 9, rating: 4 })).status).toBe(404)
    expect((await putDraft(cookie, { albumId: 9, rating: 4 })).status).toBe(404)
  })

  test("only the writer can see or delete a draft", async () => {
    const amy = await signIn("amy")
    const bob = await signIn("bob")
    const res = await putDraft(amy.cookie, { songId: 1, rating: 4 })
    const { id } = (await res.json()) as { id: string }

    expect(await myDrafts(bob.cookie)).toEqual([])
    expect((await removeDraft(bob.cookie, id)).status).toBe(404)
    expect((await removeDraft("", id)).status).toBe(401)
    expect((await draftsRoute.GET(request("", "/api/me/drafts"))).status).toBe(
      401
    )
    expect((await removeDraft(amy.cookie, "nope")).status).toBe(404)
    expect((await removeDraft(amy.cookie, id)).status).toBe(204)
    expect((await removeDraft(amy.cookie, id)).status).toBe(404)
  })

  test("the song and album return only the user's draft", async () => {
    const amy = await signIn("amy")
    const bob = await signIn("bob")
    for (const [route, target] of [
      [songRoute, { songId: 1 }],
      [albumRoute, { albumId: 1 }],
    ] as const) {
      await putDraft(amy.cookie, { ...target, text: "Nice" })
      const draftOf = async (cookie: string) => {
        const res = await route.GET(request(cookie, "/"), params("1"))
        return ((await res.json()) as { myDraft: unknown }).myDraft
      }

      expect(await draftOf(amy.cookie)).toEqual({
        id: expect.any(String),
        rating: null,
        text: "Nice",
        visibility: "public",
      })
      expect(await draftOf(bob.cookie)).toBeNull()
      expect(await draftOf("")).toBeNull()
    }
  })
})
