import { renderToStaticMarkup } from "react-dom/server"
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest"

import { getDb } from "@workspace/shared/db/client"
import { getProfile } from "@workspace/shared/db/profile"
import {
  albums,
  follows,
  likes,
  listens,
  reviews,
  songs,
  userInterests,
  users,
} from "@workspace/shared/db/schema"
import { getText, type Language } from "@workspace/shared/i18n"
import type { UserProfile, Visibility } from "@workspace/shared/types"
import UserPage from "@/app/(main)/user/[id]/page"
import { TextProvider } from "@/components/text-provider"
import { getRequestLanguage } from "@/lib/language"
import { getSessionUser } from "@/lib/session"

vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw new Error("not found")
  },
}))
vi.mock("@/lib/session", () => ({ getSessionUser: vi.fn() }))
vi.mock("@/lib/language", () => ({ getRequestLanguage: vi.fn() }))
vi.mock("@workspace/shared/auth/auth", () => ({ getCurrentUser: vi.fn() }))

const { getCurrentUser } = await import("@workspace/shared/auth/auth")
const { GET } = await import("@/app/api/users/[id]/route")

const MISSING_ID = "00000000-0000-4000-8000-000000000000"
const SONG_ID = 910001
const ALBUM_ID = 910002

const db = getDb()

type Visitor = "owner" | "follower" | "other" | "signed out"
const ids = { owner: "", follower: "", other: "" }

async function clean() {
  // Deleting users also deletes their follows, marks and reviews.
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

beforeAll(async () => {
  await clean()
  ids.owner = await addUser("Olive")
  ids.follower = await addUser("Finn")
  ids.other = await addUser("Otto")
  await db.update(users).set({ description: "Rock fan" })
  await db
    .insert(songs)
    .values({ id: SONG_ID, songName: "Secret Song", releaseDate: "2020-01-01" })
  await db.insert(albums).values({
    id: ALBUM_ID,
    albumName: "Secret Album",
    releaseDate: "2020-01-01",
  })
  await db.insert(follows).values([
    { followerId: ids.follower, followedId: ids.owner },
    { followerId: ids.owner, followedId: ids.other },
  ])
  await db.insert(userInterests).values({ userId: ids.owner, name: "Shoegaze" })
  await db.insert(listens).values({ userId: ids.owner, songId: SONG_ID })
  await db.insert(likes).values({ userId: ids.owner, albumId: ALBUM_ID })
  await db.insert(reviews).values([
    {
      userId: ids.owner,
      songId: SONG_ID,
      rating: "4.5",
      text: "Good",
      visibility: "public",
    },
    {
      userId: ids.owner,
      albumId: ALBUM_ID,
      rating: "2.0",
      text: "Mine",
      visibility: "only_me",
    },
  ])
})

afterAll(clean)

function signInAs(visitor: Visitor) {
  const id = visitor === "signed out" ? null : ids[visitor]
  vi.mocked(getSessionUser).mockResolvedValue(id ? ({ id } as never) : null)
  vi.mocked(getCurrentUser).mockResolvedValue(id ? ({ id } as never) : null)
}

async function get(id: string) {
  return GET(new Request("http://localhost/"), {
    params: Promise.resolve({ id }),
  })
}

async function renderPage(language: Language = "en", id = ids.owner) {
  vi.mocked(getRequestLanguage).mockResolvedValue(language)
  const page = await UserPage({ params: Promise.resolve({ id }) })
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>{page}</TextProvider>
  )
}

const setVisibility = (visibility: Visibility) =>
  db.update(users).set({ visibility })

const CASES: [Visibility, Visitor, boolean][] = [
  ["public", "owner", true],
  ["public", "follower", true],
  ["public", "other", true],
  ["public", "signed out", true],
  ["followers", "owner", true],
  ["followers", "follower", true],
  ["followers", "other", false],
  ["followers", "signed out", false],
  ["only_me", "owner", true],
  ["only_me", "follower", false],
  ["only_me", "other", false],
  ["only_me", "signed out", false],
]

describe.each(CASES)("%s profile, %s", (visibility, visitor, visible) => {
  test(`the endpoint and the page ${visible ? "show" : "hide"} the private data`, async () => {
    await setVisibility(visibility)
    signInAs(visitor)

    const response = await get(ids.owner)
    expect(response.status).toBe(200)
    const data = (await response.json()) as UserProfile
    const html = await renderPage()

    const basics = {
      id: ids.owner,
      name: "Olive",
      imageUrl: null,
      description: "Rock fan",
      ...(visitor === "signed out"
        ? {}
        : { isFollowing: visitor === "follower" }),
    }
    expect(html).toContain("Olive")
    expect(html).toContain("Rock fan")
    expect(html.includes("This profile is private.")).toBe(!visible)
    expect(html.includes(">Follow")).toBe(visitor !== "owner")

    if (!visible) {
      expect(data).toEqual({ ...basics, isPrivate: true })
      for (const hidden of [
        "Shoegaze",
        "Secret",
        "Listened",
        "Liked",
        "Reviewed",
        "follower",
      ]) {
        expect(html).not.toContain(hidden)
      }
      return
    }

    const song = {
      type: "song",
      id: SONG_ID,
      title: "Secret Song",
      artist: "",
      imageUrl: null,
    }
    const album = {
      ...song,
      type: "album",
      id: ALBUM_ID,
      title: "Secret Album",
    }
    // The "Only me" review is for the owner only.
    const reviewed = [{ ...song, rating: 4.5 }]
    if (visitor === "owner") reviewed.unshift({ ...album, rating: 2 })

    expect(data).toEqual({
      ...basics,
      isPrivate: false,
      followerCount: 1,
      followingCount: 1,
      interests: ["Shoegaze"],
      listened: [song],
      liked: [album],
      reviewed: expect.arrayContaining(reviewed),
    })
    expect(!data.isPrivate && data.reviewed).toHaveLength(reviewed.length)
    expect(html).toContain("Shoegaze")
    expect(html).toContain("1 follower")
    expect(html).toContain("1 following")
    expect(html).toContain(`href="/song/${SONG_ID}"`)
    expect(html).toContain(`href="/album/${ALBUM_ID}"`)
    expect(html).toContain('aria-label="4.5 out of 5 stars"')
  })
})

test("an unknown user gets a 404", async () => {
  signInAs("signed out")
  for (const id of [MISSING_ID, "nope"]) {
    expect((await get(id)).status).toBe(404)
    await expect(renderPage("en", id)).rejects.toThrow("not found")
  }
})

test("empty rows say so, and a follower button says Following", async () => {
  await setVisibility("public")
  signInAs("owner")
  const html = await renderPage("en", ids.other)

  expect(html.match(/Nothing here yet\./g)).toHaveLength(3)
  expect(html).not.toContain('aria-label="Interests"')
  expect(html).toContain(">Following</button>")
})

test("the text comes in 繁體中文 too", async () => {
  await setVisibility("only_me")
  signInAs("other")

  expect(await renderPage("zh-Hant")).toContain(
    getText("zh-Hant").profile.private
  )
})

test("a row has the 20 newest items", async () => {
  const extra = Array.from({ length: 21 }, (_, index) => ({
    id: ALBUM_ID + 1 + index,
    albumName: `Extra ${index}`,
    releaseDate: "2020-01-01",
  }))
  await db.insert(albums).values(extra)
  await db.insert(listens).values(
    extra.map((album, index) => ({
      userId: ids.follower,
      albumId: album.id,
      createdAt: new Date(Date.UTC(2026, 0, index + 1)),
    }))
  )

  const profile = await getProfile(db, ids.follower, ids.follower)

  if (!profile || profile.isPrivate) throw new Error("expected a profile")
  expect(profile.listened).toHaveLength(20)
  expect(profile.listened[0]!.title).toBe("Extra 20")
  expect(profile.listened.at(-1)!.title).toBe("Extra 1")
})
