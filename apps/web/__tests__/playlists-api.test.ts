import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  follows,
  likes,
  playlists,
  playlistSaves,
  playlistSongs,
  rateLimits,
  sessions,
  songs,
  users,
} from "@workspace/shared/db/schema"
import type {
  MyPlaylistsResponse,
  PlaylistDetail,
  PlaylistsResponse,
  Visibility,
} from "@workspace/shared/types"

const ORIGIN = "http://localhost:3000"
const PASSWORD = "correct horse battery"
const MISSING_ID = "00000000-0000-4000-8000-000000000000"

vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const playlistsRoute = await import("@/app/api/playlists/route")
const playlistRoute = await import("@/app/api/playlists/[id]/route")
const songsRoute = await import("@/app/api/playlists/[id]/songs/route")
const saveRoute = await import("@/app/api/playlists/[id]/save/route")
const myRoute = await import("@/app/api/me/playlists/route")

const db = getDb()

type Member = { id: string; cookie: string }

async function clean() {
  // Deleting users also deletes their playlists, saves, likes and follows.
  await db.delete(rateLimits)
  await db.delete(sessions)
  await db.delete(accounts)
  await db.delete(users)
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

const list = (cookie: string, query = "") =>
  playlistsRoute.GET(request(cookie, `/api/playlists?${query}`))

const mine = (cookie: string, query = "") =>
  myRoute.GET(request(cookie, `/api/me/playlists?${query}`))

const create = (cookie: string, body: unknown) =>
  playlistsRoute.POST(request(cookie, "/api/playlists", "POST", body))

const get = (cookie: string, id: string) =>
  playlistRoute.GET(request(cookie, "/"), params(id))

const update = (cookie: string, id: string, body: unknown) =>
  playlistRoute.PATCH(request(cookie, "/", "PATCH", body), params(id))

const remove = (cookie: string, id: string) =>
  playlistRoute.DELETE(request(cookie, "/", "DELETE"), params(id))

const add = (cookie: string, id: string, songIds: unknown) =>
  songsRoute.POST(request(cookie, "/", "POST", { songIds }), params(id))

const order = (cookie: string, id: string, songIds: unknown) =>
  songsRoute.PUT(request(cookie, "/", "PUT", { songIds }), params(id))

const take = (cookie: string, id: string, query: string) =>
  songsRoute.DELETE(request(cookie, `/?${query}`, "DELETE"), params(id))

const save = (cookie: string, id: string) =>
  saveRoute.POST(request(cookie, "/", "POST"), params(id))

const unsave = (cookie: string, id: string) =>
  saveRoute.DELETE(request(cookie, "/", "DELETE"), params(id))

async function listed(cookie: string, query = "") {
  const res = await list(cookie, query)
  expect(res.status).toBe(200)
  return (await res.json()) as PlaylistsResponse
}

async function myList(cookie: string, query = "") {
  const res = await mine(cookie, query)
  expect(res.status).toBe(200)
  return ((await res.json()) as MyPlaylistsResponse).playlists
}

const names = (items: { name: string }[]) => items.map((item) => item.name)

async function addPlaylist(
  userId: string,
  values: Partial<typeof playlists.$inferInsert> = {},
  songIds: number[] = []
): Promise<string> {
  const [playlist] = await db
    .insert(playlists)
    .values({ userId, name: "Sky mix", ...values })
    .returning()
  if (songIds.length > 0) {
    await db.insert(playlistSongs).values(
      songIds.map((songId, index) => ({
        playlistId: playlist!.id,
        songId,
        position: index + 1,
      }))
    )
  }
  return playlist!.id
}

async function songOrder(playlistId: string) {
  const rows = await db.select().from(playlistSongs)
  return rows
    .filter((row) => row.playlistId === playlistId)
    .sort((a, b) => a.position - b.position)
    .map((row) => [row.songId, row.position])
}

beforeEach(async () => {
  await clean()
  await db.insert(songs).values(
    [1, 2, 3, 4].map((id) => ({
      id,
      songName: `Song ${id}`,
      releaseDate: "2026-06-12",
    }))
  )
})
afterAll(async () => {
  await clean()
  await db.$client.end()
})

describe("GET /api/playlists", () => {
  test("shows only public playlists of other people with their songs", async () => {
    const amy = await signIn("amy")
    const bob = await addUser("bob")
    const id = await addPlaylist(bob, { name: "Bob" }, [2, 1])
    await addPlaylist(bob, { name: "Fans", visibility: "followers" })
    await addPlaylist(bob, { name: "Secret", visibility: "only_me" })
    await addPlaylist(amy.id, { name: "Amy" })
    await db.insert(follows).values({ followerId: amy.id, followedId: bob })
    await db.insert(playlistSaves).values({ userId: amy.id, playlistId: id })

    expect(await listed(amy.cookie)).toEqual({
      playlists: [
        {
          id,
          name: "Bob",
          user: { id: bob, name: "bob" },
          songCount: 2,
          isSaved: true,
          songs: [
            { id: 2, title: "Song 2", artist: "", imageUrl: null },
            { id: 1, title: "Song 1", artist: "", imageUrl: null },
          ],
        },
      ],
      hasMore: false,
    })
    const guest = await listed("")
    expect(names(guest.playlists).sort()).toEqual(["Amy", "Bob"])
    expect(guest.playlists.map((p) => p.isSaved)).toEqual([false, false])
  })

  test("from=following shows only people the user follows", async () => {
    const amy = await signIn("amy")
    const bob = await addUser("bob")
    const cat = await addUser("cat")
    await addPlaylist(bob, { name: "Bob" })
    await addPlaylist(cat, { name: "Cat" })
    await db.insert(follows).values({ followerId: amy.id, followedId: bob })

    const data = await listed(amy.cookie, "from=following")

    expect(names(data.playlists)).toEqual(["Bob"])
  })

  test("sorts by saves, newest and oldest, 12 per page", async () => {
    const bob = await addUser("bob")
    const cat = await addUser("cat")
    const ids: string[] = []
    for (let day = 1; day <= 13; day++) {
      ids.push(
        await addPlaylist(bob, {
          name: `P${day}`,
          createdAt: new Date(Date.UTC(2026, 0, day)),
        })
      )
    }
    await db.insert(playlistSaves).values({ userId: cat, playlistId: ids[1]! })

    const popular = await listed("")
    expect(popular.hasMore).toBe(true)
    expect(popular.playlists).toHaveLength(12)
    expect(names(popular.playlists).slice(0, 3)).toEqual(["P2", "P13", "P12"])
    const second = await listed("", "page=2")
    expect(names(second.playlists)).toEqual(["P1"])
    expect(second.hasMore).toBe(false)
    const newest = await listed("", "sort=newest")
    expect(names(newest.playlists)[0]).toBe("P13")
    const oldest = await listed("", "sort=oldest")
    expect(names(oldest.playlists)[0]).toBe("P1")
  })

  test("returns 400 for a bad filter and 401 for following", async () => {
    for (const query of ["from=me", "sort=name", "page=0"]) {
      expect((await list("", query)).status).toBe(400)
    }
    expect((await list("", "from=following")).status).toBe(401)
  })
})

describe("GET /api/me/playlists", () => {
  test("lists created playlists, sorted, with hasSongs", async () => {
    const amy = await signIn("amy")
    await addPlaylist(
      amy.id,
      { name: "Old", createdAt: new Date("2026-01-01") },
      [1, 2]
    )
    await addPlaylist(
      amy.id,
      { name: "New", visibility: "only_me", createdAt: new Date("2026-02-01") },
      [1]
    )

    const data = await myList(amy.cookie, "songIds=1,2,2")
    expect(data.map((p) => [p.name, p.hasSongs, p.songCount])).toEqual([
      ["New", false, 1],
      ["Old", true, 2],
    ])
    expect((await myList(amy.cookie)).map((p) => p.hasSongs)).toEqual([
      false,
      false,
    ])
    expect(names(await myList(amy.cookie, "sort=oldest"))).toEqual([
      "Old",
      "New",
    ])
  })

  test("leaves out saved playlists the user may no longer see", async () => {
    const amy = await signIn("amy")
    const bob = await addUser("bob")
    const cat = await addUser("cat")
    const saved = [
      await addPlaylist(bob, { name: "Public" }),
      await addPlaylist(bob, { name: "Followed", visibility: "followers" }),
      await addPlaylist(cat, { name: "Unfollowed", visibility: "followers" }),
      await addPlaylist(bob, { name: "Secret", visibility: "only_me" }),
    ]
    await db.insert(follows).values({ followerId: amy.id, followedId: bob })
    await db
      .insert(playlistSaves)
      .values(saved.map((playlistId) => ({ userId: amy.id, playlistId })))

    const data = await myList(amy.cookie, "type=saved")

    expect(names(data).sort()).toEqual(["Followed", "Public"])
    expect(await myList(amy.cookie)).toEqual([])
  })

  test("returns 400 for a bad filter and 401 when signed out", async () => {
    const { cookie } = await signIn("amy")
    for (const query of ["type=liked", "sort=name", "songIds=a", "songIds="]) {
      expect((await mine(cookie, query)).status).toBe(400)
    }
    expect((await mine("")).status).toBe(401)
  })
})

describe("POST /api/playlists", () => {
  test("returns 201 and trims the name, which may repeat", async () => {
    const { cookie } = await signIn("amy")

    const res = await create(cookie, { name: "  Sky mix  " })
    expect(res.status).toBe(201)
    const { id } = (await res.json()) as { id: string }
    const full = await create(cookie, {
      name: "Sky mix",
      description: "a".repeat(250),
      visibility: "only_me",
    })
    expect(full.status).toBe(201)
    expect((await create(cookie, { name: ` ${"a".repeat(80)} ` })).status).toBe(
      201
    )

    const saved = await db.select().from(playlists)
    expect(saved.find((p) => p.id === id)).toMatchObject({
      name: "Sky mix",
      description: null,
      visibility: "public",
    })
  })

  test("returns 400 for invalid input and 401 when signed out", async () => {
    const { cookie } = await signIn("amy")
    for (const body of [
      null,
      {},
      { name: "   " },
      { name: "a".repeat(81) },
      { name: "Mix", description: "a".repeat(251) },
      { name: "Mix", visibility: "private" },
    ]) {
      expect((await create(cookie, body)).status).toBe(400)
    }
    expect((await create("", { name: "Mix" })).status).toBe(401)
    expect(await db.select().from(playlists)).toHaveLength(0)
  })
})

describe("who may see a playlist", () => {
  const cases: [Visibility, number[]][] = [
    // owner, follower, other user, signed out
    ["public", [200, 200, 200, 200]],
    ["followers", [200, 200, 404, 404]],
    ["only_me", [200, 404, 404, 404]],
  ]

  test.each(cases)("%s: opening and saving", async (visibility, statuses) => {
    const amy = await signIn("amy")
    const fan = await signIn("fan")
    const other = await signIn("other")
    await db.insert(follows).values({ followerId: fan.id, followedId: amy.id })
    const id = await addPlaylist(amy.id, { visibility })
    const viewers = [amy.cookie, fan.cookie, other.cookie, ""]

    const opened = []
    const saved = []
    for (const cookie of viewers) {
      opened.push((await get(cookie, id)).status)
      saved.push((await save(cookie, id)).status)
    }

    expect(opened).toEqual(statuses)
    expect(saved).toEqual([
      403,
      statuses[1] === 200 ? 204 : 404,
      statuses[2] === 200 ? 204 : 404,
      401,
    ])
  })
})

describe("GET /api/playlists/:id", () => {
  test("returns the songs in order with the viewer's marks", async () => {
    const amy = await signIn("amy")
    const bob = await signIn("bob")
    const id = await addPlaylist(amy.id, { description: "Rainy" }, [2, 1])
    await db.insert(likes).values({ userId: bob.id, songId: 1 })
    await save(bob.cookie, id)

    const res = await get(bob.cookie, id)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      id,
      name: "Sky mix",
      description: "Rainy",
      visibility: "public",
      user: { id: amy.id, name: "amy" },
      songCount: 2,
      isSaved: true,
      songs: [
        {
          id: 2,
          title: "Song 2",
          artist: "",
          imageUrl: null,
          isLiked: false,
        },
        { id: 1, title: "Song 1", artist: "", imageUrl: null, isLiked: true },
      ],
    })
    const guest = (await (await get("", id)).json()) as PlaylistDetail
    expect(guest.isSaved).toBe(false)
    expect(guest.songs.map((s) => s.isLiked)).toEqual([false, false])
  })

  test("returns 404 for a missing playlist", async () => {
    expect((await get("", MISSING_ID)).status).toBe(404)
    expect((await get("", "abc")).status).toBe(404)
  })
})

describe("only the owner changes a playlist", () => {
  test("returns 200 on change and 204 on delete", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, { description: "Rainy" }, [1])

    const res = await update(amy.cookie, id, { name: " Rain mix " })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      id,
      name: "Rain mix",
      description: "Rainy",
      visibility: "public",
    })
    const cleared = await update(amy.cookie, id, { description: "" })
    expect(await cleared.json()).toMatchObject({ description: null })

    expect((await remove(amy.cookie, id)).status).toBe(204)
    expect(await db.select().from(playlists)).toHaveLength(0)
    expect(await db.select().from(playlistSongs)).toHaveLength(0)
  })

  test("returns 400 for an invalid change", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id)
    for (const body of [null, {}, { name: " " }, { userId: MISSING_ID }]) {
      expect((await update(amy.cookie, id, body)).status).toBe(400)
    }
  })

  test("returns 401, 403 and 404 for every change", async () => {
    const amy = await signIn("amy")
    const bob = await signIn("bob")
    const open = await addPlaylist(amy.id, {}, [1, 2])
    const hidden = await addPlaylist(amy.id, { visibility: "only_me" })
    const changes = [
      (cookie: string, id: string) => update(cookie, id, { name: "Mine" }),
      remove,
      (cookie: string, id: string) => add(cookie, id, [3]),
      (cookie: string, id: string) => order(cookie, id, [2, 1]),
      (cookie: string, id: string) => take(cookie, id, "songIds=1"),
    ]

    for (const change of changes) {
      expect((await change("", open)).status).toBe(401)
      expect((await change(bob.cookie, open)).status).toBe(403)
      for (const id of [hidden, MISSING_ID, "abc"]) {
        expect((await change(bob.cookie, id)).status).toBe(404)
      }
    }
    expect(await db.select().from(playlists)).toHaveLength(2)
    expect(await songOrder(open)).toEqual([
      [1, 1],
      [2, 2],
    ])
  })
})

describe("/api/playlists/:id/songs", () => {
  test("adds songs to the end and skips ones already there", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, {}, [2])

    expect((await add(amy.cookie, id, [4, 2, 1, 4])).status).toBe(204)
    expect((await add(amy.cookie, id, [1])).status).toBe(204)

    expect(await songOrder(id)).toEqual([
      [2, 1],
      [4, 2],
      [1, 3],
    ])
  })

  test("returns 400 for bad or unknown songs and adds none", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id)
    for (const songIds of [undefined, [], ["1"], [0], [1, 99]]) {
      expect((await add(amy.cookie, id, songIds)).status).toBe(400)
    }
    expect(await songOrder(id)).toEqual([])
  })

  test("saves a new order", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, {}, [1, 2, 3])
    const empty = await addPlaylist(amy.id)

    expect((await order(amy.cookie, id, [3, 1, 2])).status).toBe(204)
    expect((await order(amy.cookie, empty, [])).status).toBe(204)

    expect(await songOrder(id)).toEqual([
      [3, 1],
      [1, 2],
      [2, 3],
    ])
  })

  test("returns 400 when the new order does not match", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, {}, [1, 2])
    for (const songIds of [undefined, [], [1], [1, 1], [1, 2, 2], [1, 3]]) {
      expect((await order(amy.cookie, id, songIds)).status).toBe(400)
    }
    expect(await songOrder(id)).toEqual([
      [1, 1],
      [2, 2],
    ])
  })

  test("removes songs and closes the gaps", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, {}, [1, 2, 3, 4])

    expect((await take(amy.cookie, id, "songIds=1,3")).status).toBe(204)

    expect(await songOrder(id)).toEqual([
      [2, 1],
      [4, 2],
    ])
  })

  test("returns 400 without song IDs", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, {}, [1])
    for (const query of ["", "songIds=", "songIds=a"]) {
      expect((await take(amy.cookie, id, query)).status).toBe(400)
    }
  })

  test("keeps the order whole when requests run at the same time", async () => {
    const amy = await signIn("amy")
    const id = await addPlaylist(amy.id, {}, [1])
    const positions = async () => (await songOrder(id)).map((row) => row[1])

    await Promise.all([
      add(amy.cookie, id, [2]),
      add(amy.cookie, id, [3]),
      add(amy.cookie, id, [4]),
    ])
    expect(await positions()).toEqual([1, 2, 3, 4])

    await Promise.all([
      take(amy.cookie, id, "songIds=1"),
      take(amy.cookie, id, "songIds=3"),
    ])
    expect(await positions()).toEqual([1, 2])
  })
})

describe("/api/playlists/:id/save", () => {
  test("saves once and unsaves, also when sent twice", async () => {
    const amy = await signIn("amy")
    const bob = await addUser("bob")
    const id = await addPlaylist(bob)

    expect((await save(amy.cookie, id)).status).toBe(204)
    expect((await save(amy.cookie, id)).status).toBe(204)
    expect(await db.select().from(playlistSaves)).toHaveLength(1)

    expect((await unsave(amy.cookie, id)).status).toBe(204)
    expect((await unsave(amy.cookie, id)).status).toBe(204)
    expect((await unsave(amy.cookie, "abc")).status).toBe(204)
    expect(await db.select().from(playlistSaves)).toHaveLength(0)
  })

  test("returns 401 when signed out and 404 for a missing playlist", async () => {
    const amy = await signIn("amy")
    expect((await save("", MISSING_ID)).status).toBe(401)
    expect((await unsave("", MISSING_ID)).status).toBe(401)
    expect((await save(amy.cookie, MISSING_ID)).status).toBe(404)
    expect((await save(amy.cookie, "abc")).status).toBe(404)
  })
})
