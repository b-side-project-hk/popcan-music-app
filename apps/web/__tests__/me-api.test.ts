import { createHash } from "node:crypto"

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from "vitest"

import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  rateLimits,
  sessions,
  userInterests,
  users,
  verifications,
} from "@workspace/shared/db/schema"
import type { Me } from "@workspace/shared/types"

const ORIGIN = "http://localhost:3000"
const PASSWORD = "correct horse battery"
const LEAKED = "leaked password 12345"

vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)

const { handleAuthRequest } = await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const { GET, PATCH } = await import("@/app/api/me/route")
const { POST: postTerms } = await import("@/app/api/me/terms/route")
const { POST: postPassword } = await import("@/app/api/me/password/route")

const db = getDb()

async function clean() {
  await db.delete(rateLimits)
  await db.delete(verifications)
  await db.delete(sessions)
  await db.delete(accounts)
  await db.delete(userInterests)
  await db.delete(users)
}

async function signIn(hasPassword: boolean): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({ email: "amy@example.com", name: "Amy" })
    .returning()
  await db.insert(accounts).values({
    userId: user!.id,
    providerId: "credential",
    accountId: user!.id,
    password: await hashPassword(PASSWORD),
  })
  const res = await handleAuthRequest(
    new Request(`${ORIGIN}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify({ email: "amy@example.com", password: PASSWORD }),
    })
  )
  if (!hasPassword) {
    await db.delete(accounts)
    await db.insert(accounts).values({
      userId: user!.id,
      providerId: "google",
      accountId: "g-1",
    })
  }
  return res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ")
}

function call(
  method: "GET" | "PATCH" | "POST",
  cookie: string | null,
  body?: unknown
) {
  return new Request(`${ORIGIN}/api/me`, {
    method,
    headers: {
      "content-type": "application/json",
      origin: ORIGIN,
      ...(cookie ? { cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function patch(cookie: string, body: unknown) {
  return PATCH(call("PATCH", cookie, body))
}

beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string | URL | Request) => {
      const prefix = String(url).split("/range/")[1] ?? ""
      const leaked = createHash("sha1")
        .update(LEAKED)
        .digest("hex")
        .toUpperCase()
      return new Response(
        leaked.startsWith(prefix) ? `${leaked.slice(5)}:9` : ""
      )
    })
  )
})

beforeEach(clean)
afterAll(async () => {
  vi.unstubAllGlobals()
  await clean()
  await db.$client.end()
})

describe("not signed in", () => {
  test("every endpoint returns 401", async () => {
    expect((await GET(call("GET", null))).status).toBe(401)
    expect((await PATCH(call("PATCH", null, {}))).status).toBe(401)
    expect((await postTerms(call("POST", null))).status).toBe(401)
    expect(
      (await postPassword(call("POST", null, { newPassword: PASSWORD }))).status
    ).toBe(401)
  })
})

describe("GET /api/me", () => {
  test("returns the account with its sign-in methods", async () => {
    const cookie = await signIn(true)
    const res = await GET(call("GET", cookie))
    const me = (await res.json()) as Me
    expect(res.status).toBe(200)
    expect(me.email).toBe("amy@example.com")
    expect(me.signInMethods).toEqual(["password"])
    expect(me.gender).toBe("prefer_not_to_say")
    expect(me.termsAccepted).toBe(false)
    expect(me.interests).toEqual([])
  })

  test("a Google user has no password method", async () => {
    const cookie = await signIn(false)
    const me = (await (await GET(call("GET", cookie))).json()) as Me
    expect(me.signInMethods).toEqual(["google"])
  })
})

describe("PATCH /api/me", () => {
  test("changes only the sent fields and updates the full name", async () => {
    const cookie = await signIn(true)
    await patch(cookie, { firstName: " Amy ", lastName: "Chan" })
    const res = await patch(cookie, {
      description: "I love jazz",
      interests: ["Jazz", "Rock"],
      language: "zh-Hant",
      dateOfBirth: "2000-01-31",
    })
    const me = (await res.json()) as Me
    expect(res.status).toBe(200)
    expect(me.firstName).toBe("Amy")
    expect(me.lastName).toBe("Chan")
    expect(me.description).toBe("I love jazz")
    expect(me.interests).toEqual(["Jazz", "Rock"])
    expect(me.language).toBe("zh-Hant")
    expect(me.dateOfBirth).toBe("2000-01-31")
    const [row] = await db.select().from(users)
    expect(row!.name).toBe("Amy Chan")
  })

  test("accepts custom gender and clears it when gender changes", async () => {
    const cookie = await signIn(true)
    const first = (await (
      await patch(cookie, { gender: "custom", customGender: "Text" })
    ).json()) as Me
    expect(first.customGender).toBe("Text")
    const second = (await (
      await patch(cookie, { gender: "male" })
    ).json()) as Me
    expect(second.customGender).toBeNull()
  })

  test("accepts null image and replaces interests", async () => {
    const cookie = await signIn(true)
    await patch(cookie, { interests: ["Jazz"] })
    const res = await patch(cookie, { imageUrl: null, interests: ["Pop"] })
    expect(res.status).toBe(200)
    expect(((await res.json()) as Me).interests).toEqual(["Pop"])
  })

  test.each([
    ["empty name", { firstName: "   " }],
    ["long name", { lastName: "a".repeat(51) }],
    ["long description", { description: "a".repeat(251) }],
    ["bad gender", { gender: "x" }],
    ["bad language", { language: "fr" }],
    ["bad visibility", { visibility: "all" }],
    ["long custom gender", { gender: "custom", customGender: "a".repeat(51) }],
    [
      "custom text without custom gender",
      { gender: "male", customGender: "x" },
    ],
    ["fake date", { dateOfBirth: "2000-02-31" }],
    ["future date", { dateOfBirth: "2999-01-01" }],
    ["impossible month", { dateOfBirth: "2000-13-01" }],
    [
      "too many interests",
      { interests: Array.from({ length: 11 }, (_, i) => `i${i}`) },
    ],
    ["empty interest", { interests: [" "] }],
    ["long interest", { interests: ["a".repeat(31)] }],
    ["same interest twice", { interests: ["Jazz", "jazz"] }],
    ["image link", { imageUrl: "https://x.com/a.png" }],
    ["unknown field", { email: "x@example.com" }],
  ])("returns 400 and changes nothing for %s", async (_name, body) => {
    const cookie = await signIn(true)
    const res = await patch(cookie, { firstName: "Ok", ...body })
    expect(res.status).toBe(400)
    const [row] = await db.select().from(users)
    expect(row!.firstName).toBeNull()
  })

  test("returns 400 for a body that is not JSON", async () => {
    const cookie = await signIn(true)
    const res = await PATCH(
      new Request(`${ORIGIN}/api/me`, {
        method: "PATCH",
        headers: { cookie },
        body: "nope",
      })
    )
    expect(res.status).toBe(400)
  })
})

describe("POST /api/me/terms", () => {
  test("saves the time once and keeps the first one", async () => {
    const cookie = await signIn(true)
    expect((await postTerms(call("POST", cookie))).status).toBe(204)
    const [first] = await db.select().from(users)
    expect(first!.termsAcceptedAt).not.toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect((await postTerms(call("POST", cookie))).status).toBe(204)
    const [second] = await db.select().from(users)
    expect(second!.termsAcceptedAt).toEqual(first!.termsAcceptedAt)
  })
})

describe("POST /api/me/password", () => {
  test("saves a first password", async () => {
    const cookie = await signIn(false)
    const res = await postPassword(
      call("POST", cookie, { newPassword: "a brand new long password" })
    )
    expect(res.status).toBe(204)
    const me = (await (await GET(call("GET", cookie))).json()) as Me
    expect(me.signInMethods).toEqual(["password", "google"])
  })

  test.each([
    ["too short", "short"],
    ["too long", "a".repeat(129)],
    ["leaked", LEAKED],
  ])("returns 400 when the password is %s", async (_name, newPassword) => {
    const cookie = await signIn(false)
    const res = await postPassword(call("POST", cookie, { newPassword }))
    expect(res.status).toBe(400)
  })

  test("returns 400 when the user already has a password", async () => {
    const cookie = await signIn(true)
    const res = await postPassword(
      call("POST", cookie, { newPassword: "another long password here" })
    )
    expect(res.status).toBe(400)
  })

  test("returns 400 when the body is wrong", async () => {
    const cookie = await signIn(false)
    expect((await postPassword(call("POST", cookie, {}))).status).toBe(400)
  })
})
