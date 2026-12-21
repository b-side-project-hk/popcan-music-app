import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  blocks,
  follows,
  rateLimits,
  sessions,
  userInterests,
  users,
} from "@workspace/shared/db/schema"
import type {
  CommunityResponse,
  MembersResponse,
} from "@workspace/shared/types"

const ORIGIN = "http://localhost:3000"
const PASSWORD = "correct horse battery"
const MISSING_ID = "00000000-0000-4000-8000-000000000000"

vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const usersRoute = await import("@/app/api/users/route")
const followRoute = await import("@/app/api/users/[id]/follow/route")
const blockRoute = await import("@/app/api/users/[id]/block/route")
const communityRoute = await import("@/app/api/me/community/route")

const db = getDb()

async function clean() {
  // Deleting users also deletes their interests, follows and blocks.
  await db.delete(rateLimits)
  await db.delete(sessions)
  await db.delete(accounts)
  await db.delete(users)
}

// A higher day means a newer member.
async function addUser(name: string, day = 1): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      email: `${name.replace(/\W/g, "")}-${day}@example.com`,
      name,
      createdAt: new Date(Date.UTC(2026, 0, day)),
    })
    .returning()
  return user!.id
}

async function signIn(name: string) {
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
        email: `${name}-1@example.com`,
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

function request(cookie: string, path: string, method = "GET") {
  return new Request(`${ORIGIN}${path}`, { method, headers: { cookie } })
}

const params = (id: string) => ({ params: Promise.resolve({ id }) })

const search = (cookie: string, query = "") =>
  usersRoute.GET(request(cookie, `/api/users?${query}`))

const community = (cookie: string, query = "") =>
  communityRoute.GET(request(cookie, `/api/me/community?${query}`))

const follow = async (cookie: string, id: string) =>
  (await followRoute.POST(request(cookie, "/", "POST"), params(id))).status

const unfollow = async (cookie: string, id: string) =>
  (await followRoute.DELETE(request(cookie, "/", "DELETE"), params(id))).status

const block = async (cookie: string, id: string) =>
  (await blockRoute.POST(request(cookie, "/", "POST"), params(id))).status

const unblock = async (cookie: string, id: string) =>
  (await blockRoute.DELETE(request(cookie, "/", "DELETE"), params(id))).status

async function found(cookie: string, query = "") {
  const res = await search(cookie, query)
  expect(res.status).toBe(200)
  return (await res.json()) as MembersResponse
}

async function listed(cookie: string, query = "") {
  const res = await community(cookie, query)
  expect(res.status).toBe(200)
  return (await res.json()) as CommunityResponse
}

const names = (data: CommunityResponse) => data.users.map((user) => user.name)

const addFollow = (followerId: string, followedId: string, day = 1) =>
  db.insert(follows).values({
    followerId,
    followedId,
    createdAt: new Date(Date.UTC(2026, 0, day)),
  })

let me: { id: string; cookie: string }

beforeEach(async () => {
  await clean()
  me = await signIn("me")
})

afterAll(clean)

describe("GET /api/users", () => {
  test("returns 401 when not signed in", async () => {
    expect((await search("")).status).toBe(401)
  })

  test("suggests members by shared interests and friends, then newest", async () => {
    const friend = await addUser("friend")
    const both = await addUser("both", 2)
    const interest = await addUser("interest", 3)
    const newer = await addUser("newer", 9)
    await addUser("older", 4)
    await addFollow(me.id, friend)
    await addFollow(friend, both)
    await db.insert(userInterests).values([
      { userId: me.id, name: "Rock" },
      { userId: me.id, name: "Jazz" },
      { userId: both, name: "Rock" },
      { userId: interest, name: "Jazz" },
      { userId: newer, name: "Pop" },
    ])

    const data = await found(me.cookie)

    expect(names(data)).toEqual(["both", "interest", "newer", "older"])
    expect(data.users[0]).toEqual({
      id: both,
      name: "both",
      imageUrl: null,
      isFollowing: false,
    })
    expect(data.hasMore).toBe(false)
  })

  test("searches all members by name, also followed and private ones", async () => {
    const ben = await addUser("Ben Lee")
    await addUser("Benny")
    await addUser("Amy")
    await db.update(users).set({ visibility: "only_me" })
    await addFollow(me.id, ben)

    const data = await found(me.cookie, "q=%20bEn%20")

    expect(data.users.map((u) => [u.name, u.isFollowing])).toEqual([
      ["Ben Lee", true],
      ["Benny", false],
    ])
    expect(names(await found(me.cookie, "q=me"))).toEqual([])
    expect(names(await found(me.cookie, "q=%25"))).toEqual([])
    expect(names(await found(me.cookie, "q=example.com"))).toEqual([])
  })

  test("never shows anyone with a block in either direction", async () => {
    const blockedByMe = await addUser("Sam one")
    const blockedMe = await addUser("Sam two")
    await addUser("Sam three")
    await db.insert(blocks).values([
      { blockerId: me.id, blockedId: blockedByMe },
      { blockerId: blockedMe, blockedId: me.id },
    ])

    expect(names(await found(me.cookie))).toEqual(["Sam three"])
    expect(names(await found(me.cookie, "q=sam"))).toEqual(["Sam three"])
  })

  test("gives 20 members per page and reads a bad page as the first", async () => {
    for (let day = 1; day <= 21; day++) await addUser(`m${day}`, day)

    const first = await found(me.cookie)
    const second = await found(me.cookie, "page=2")

    expect(first.users).toHaveLength(20)
    expect(first.hasMore).toBe(true)
    expect(names(second)).toEqual(["m1"])
    expect(second.hasMore).toBe(false)
    expect(await found(me.cookie, "page=abc")).toEqual(first)
  })
})

describe("GET /api/me/community", () => {
  test("returns 401 when not signed in", async () => {
    expect((await community("")).status).toBe(401)
  })

  test("returns 400 for an invalid filter", async () => {
    for (const query of ["type=friends", "type=", "page=0"]) {
      expect((await community(me.cookie, query)).status).toBe(400)
    }
  })

  test("lists own follows, followers and blocks, newest first", async () => {
    const amy = await addUser("amy")
    const bo = await addUser("bo")
    const cat = await addUser("cat")
    await addFollow(me.id, amy, 1)
    await addFollow(me.id, bo, 2)
    await addFollow(cat, me.id)
    await addFollow(amy, bo)
    await db.insert(blocks).values({ blockerId: me.id, blockedId: cat })

    expect(await listed(me.cookie, "type=following")).toEqual({
      users: [
        { id: bo, name: "bo", imageUrl: null },
        { id: amy, name: "amy", imageUrl: null },
      ],
      hasMore: false,
    })
    expect(names(await listed(me.cookie, "type=followers"))).toEqual(["cat"])
    expect(names(await listed(me.cookie, "type=blocked"))).toEqual(["cat"])
  })

  test("gives 20 members per page", async () => {
    for (let day = 1; day <= 21; day++) {
      await addFollow(me.id, await addUser(`m${day}`, day), day)
    }

    const first = await listed(me.cookie)

    expect(first.users).toHaveLength(20)
    expect(first.hasMore).toBe(true)
    expect(names(await listed(me.cookie, "page=2"))).toEqual(["m1"])
  })
})

describe("follow and unfollow", () => {
  test("returns 401 when not signed in", async () => {
    expect(await follow("", MISSING_ID)).toBe(401)
    expect(await unfollow("", MISSING_ID)).toBe(401)
  })

  test("follows once and unfollows only the own follow", async () => {
    const ben = await addUser("ben")
    await addFollow(ben, me.id)

    expect(await follow(me.cookie, ben)).toBe(204)
    expect(await follow(me.cookie, ben)).toBe(204)
    expect(names(await listed(me.cookie))).toEqual(["ben"])

    expect(await unfollow(me.cookie, ben)).toBe(204)
    expect(await unfollow(me.cookie, ben)).toBe(204)
    expect(await unfollow(me.cookie, "nope")).toBe(204)
    expect(await db.select().from(follows)).toMatchObject([
      { followerId: ben, followedId: me.id },
    ])
  })

  test("returns 400 for the own account", async () => {
    expect(await follow(me.cookie, me.id)).toBe(400)
    expect(await follow(me.cookie, me.id.toUpperCase())).toBe(400)
  })

  test("returns 404 for an unknown user", async () => {
    expect(await follow(me.cookie, MISSING_ID)).toBe(404)
    expect(await follow(me.cookie, "nope")).toBe(404)
  })
})

describe("block and unblock", () => {
  test("returns 401 when not signed in", async () => {
    expect(await block("", MISSING_ID)).toBe(401)
    expect(await unblock("", MISSING_ID)).toBe(401)
  })

  test("returns 400 for the own account and 404 for an unknown user", async () => {
    expect(await block(me.cookie, me.id)).toBe(400)
    expect(await block(me.cookie, MISSING_ID)).toBe(404)
    expect(await block(me.cookie, "nope")).toBe(404)
  })

  test("removes both follows and stops new ones until unblocked", async () => {
    const ben = await signIn("ben")
    const amy = await addUser("amy")
    await addFollow(me.id, ben.id)
    await addFollow(ben.id, me.id)
    await addFollow(me.id, amy)

    expect(await block(me.cookie, ben.id)).toBe(204)
    expect(await block(me.cookie, ben.id)).toBe(204)
    expect(await db.select().from(follows)).toMatchObject([
      { followerId: me.id, followedId: amy },
    ])
    expect(await follow(me.cookie, ben.id)).toBe(403)
    expect(await follow(ben.cookie, me.id)).toBe(403)

    // Only the blocker can remove the block.
    expect(await unblock(ben.cookie, me.id)).toBe(204)
    expect(await follow(ben.cookie, me.id)).toBe(403)

    expect(await unblock(me.cookie, ben.id)).toBe(204)
    expect(await unblock(me.cookie, "nope")).toBe(204)
    expect(await follow(me.cookie, ben.id)).toBe(204)
    expect(await follow(ben.cookie, me.id)).toBe(204)
  })

  test("a follow and a block at the same time leave no follow", async () => {
    const ben = await signIn("ben")

    await Promise.all([follow(ben.cookie, me.id), block(me.cookie, ben.id)])

    expect(await db.select().from(follows)).toEqual([])
  })
})
