import { createHash } from "node:crypto"

import { eq, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from "vitest"

import {
  accounts,
  blocks,
  follows,
  likes,
  listens,
  notifications,
  playlists,
  playlistSaves,
  playlistSongs,
  rateLimits,
  recentSearches,
  reviewDrafts,
  reviewLikes,
  reviews,
  sessions,
  songs,
  userInterests,
  users,
  verifications,
} from "../db/schema.js"

const sendCodeEmail = vi.fn()
vi.mock("@workspace/shared/email/send-code-email", () => ({ sendCodeEmail }))

const PASSWORD = "correct horse battery"
const LEAKED = "leaked password 12345"
const ORIGIN = "http://localhost:3000"

vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL ?? "")
vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret-1234")
vi.stubEnv("BETTER_AUTH_URL", ORIGIN)
vi.stubEnv("GOOGLE_CLIENT_ID", "test-client-id")
vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-client-secret")
vi.stubEnv("R2_ACCOUNT_ID", "account")
vi.stubEnv("R2_ACCESS_KEY_ID", "key-id")
vi.stubEnv("R2_SECRET_ACCESS_KEY", "secret")
vi.stubEnv("R2_BUCKET", "bucket")
vi.stubEnv("R2_PUBLIC_URL", "https://img.example.com")

const { getCurrentUser, handleAuthRequest } =
  await import("@workspace/shared/auth/auth")
const { hashPassword } = await import("@workspace/shared/auth/password")
const { createPictureUpload } =
  await import("@workspace/shared/storage/picture")

const db = drizzle(process.env.TEST_DATABASE_URL ?? "")

function post(
  path: string,
  body: object,
  headers: Record<string, string> = {}
) {
  return handleAuthRequest(
    new Request(`${ORIGIN}/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: ORIGIN,
        ...headers,
      },
      body: JSON.stringify(body),
    })
  )
}

function cookieOf(res: Response): string {
  return res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ")
}

async function addUser(email: string, methods: ("password" | "google")[]) {
  const [user] = await db
    .insert(users)
    .values({ email, name: "Amy" })
    .returning()
  if (methods.includes("password")) {
    await db.insert(accounts).values({
      userId: user!.id,
      providerId: "credential",
      accountId: user!.id,
      password: await hashPassword(PASSWORD),
    })
  }
  if (methods.includes("google")) {
    await db.insert(accounts).values({
      userId: user!.id,
      providerId: "google",
      accountId: "g-1",
    })
  }
  return user!
}

async function signIn(email: string) {
  const res = await post("/sign-in/email", { email, password: PASSWORD })
  expect(res.status).toBe(200)
  return cookieOf(res)
}

function lastCode(): string {
  return sendCodeEmail.mock.calls.at(-1)![0].code
}

let googleProfile: Record<string, unknown> = {}
// The files asked to be removed from R2, and whether R2 answers.
let removedFiles: string[] = []
let storageDown = false

function fakeIdToken(): string {
  const part = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url")
  return `${part({ alg: "none" })}.${part(googleProfile)}.sig`
}

beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      if (init?.method === "DELETE") {
        if (storageDown) throw new Error("R2 is down")
        removedFiles.push(new URL(String(url)).pathname)
        return new Response(null, { status: 204 })
      }
      if (String(url).includes("oauth2.googleapis.com/token")) {
        return Response.json({
          access_token: "fake",
          token_type: "Bearer",
          id_token: fakeIdToken(),
        })
      }
      const prefix = String(url).split("/range/")[1] ?? ""
      const leaked = createHash("sha1")
        .update(LEAKED)
        .digest("hex")
        .toUpperCase()
      const body = leaked.startsWith(prefix) ? `${leaked.slice(5)}:9` : ""
      return new Response(body)
    })
  )
})

afterAll(async () => {
  vi.unstubAllGlobals()
  await db.$client.end()
})

beforeEach(async () => {
  sendCodeEmail.mockReset()
  removedFiles = []
  storageDown = false
  await db.execute(
    sql`truncate public.users, public.verifications, public.rate_limits cascade`
  )
})

describe("check-email", () => {
  test("tells password, google and new apart", async () => {
    await addUser("pw@mail.com", ["password"])
    await addUser("both@mail.com", ["password", "google"])
    await addUser("g@mail.com", ["google"])
    await addUser("none@mail.com", [])
    const answer = async (email: string) =>
      (await (await post("/check-email", { email })).json()).method
    expect(await answer("pw@mail.com")).toBe("password")
    expect(await answer("both@mail.com")).toBe("password")
    expect(await answer("g@mail.com")).toBe("google")
    expect(await answer("none@mail.com")).toBe("new")
    expect(await answer("nobody@mail.com")).toBe("new")
  })

  test("rejects an invalid email", async () => {
    expect((await post("/check-email", { email: "nope" })).status).toBe(400)
  })
})

describe("sign-in code", () => {
  const send = (email: string, headers = {}) =>
    post(
      "/email-otp/send-verification-otp",
      { email, type: "sign-in" },
      headers
    )

  test("sends a 6-digit code that is stored hashed and lasts 10 minutes", async () => {
    expect((await send("new@mail.com")).status).toBe(200)
    const code = lastCode()
    expect(code).toMatch(/^\d{6}$/)
    expect(sendCodeEmail.mock.calls[0]![0].reason).toBe("sign-up")
    const [row] = await db.select().from(verifications)
    expect(row!.value).not.toContain(code)
    const minutes = (row!.expiresAt.getTime() - Date.now()) / 60_000
    expect(minutes).toBeGreaterThan(9)
    expect(minutes).toBeLessThanOrEqual(10)
  })

  test("a new code stops the old one", async () => {
    await send("new@mail.com")
    const oldCode = lastCode()
    await send("new@mail.com")
    const newCode = lastCode()
    const wrong = oldCode === newCode ? "000000" : oldCode
    const res = await post("/sign-in/email-otp", {
      email: "new@mail.com",
      otp: wrong,
    })
    expect(res.status).toBe(400)
    expect(
      (
        await post("/sign-in/email-otp", {
          email: "new@mail.com",
          otp: newCode,
        })
      ).status
    ).toBe(200)
  })

  test("returns 403 after 5 wrong tries", async () => {
    await send("new@mail.com")
    const wrong = lastCode() === "000000" ? "111111" : "000000"
    for (let i = 0; i < 5; i++) {
      expect(
        (
          await post("/sign-in/email-otp", {
            email: "new@mail.com",
            otp: wrong,
          })
        ).status
      ).toBe(400)
    }
    const res = await post("/sign-in/email-otp", {
      email: "new@mail.com",
      otp: lastCode(),
    })
    expect(res.status).toBe(403)
  })

  test("a sign-up request cannot choose the picture", async () => {
    await send("new@mail.com")
    const res = await post("/sign-in/email-otp", {
      email: "new@mail.com",
      otp: lastCode(),
      image: "https://x.com/a.png",
    })
    expect(res.status).toBe(200)
    const [user] = await db.select().from(users)
    expect(user!.imageUrl).toBeNull()
  })

  test("sends nothing to an email with a password or Google", async () => {
    await addUser("pw@mail.com", ["password"])
    await addUser("g@mail.com", ["google"])
    expect((await send("pw@mail.com")).status).toBe(200)
    expect((await send("g@mail.com")).status).toBe(200)
    expect(sendCodeEmail).not.toHaveBeenCalled()
  })

  test("the right code creates the user, signs in and uses the language cookie", async () => {
    await send("zh@mail.com", { cookie: "language=zh-Hant" })
    const res = await post(
      "/sign-in/email-otp",
      { email: "zh@mail.com", otp: lastCode() },
      { cookie: "language=zh-Hant" }
    )
    expect(res.status).toBe(200)
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, "zh@mail.com"))
    expect(user!.language).toBe("zh-Hant")
    expect(sendCodeEmail.mock.calls[0]![0].language).toBe("zh-Hant")
    expect(
      (await getCurrentUser(new Headers({ cookie: cookieOf(res) })))?.email
    ).toBe("zh@mail.com")

    await send("en@mail.com")
    await post("/sign-in/email-otp", { email: "en@mail.com", otp: lastCode() })
    const [en] = await db
      .select()
      .from(users)
      .where(eq(users.email, "en@mail.com"))
    expect(en!.language).toBe("en")
  })
})

describe("password sign-in", () => {
  test("the right password signs in", async () => {
    await addUser("pw@mail.com", ["password"])
    const res = await post("/sign-in/email", {
      email: "pw@mail.com",
      password: PASSWORD,
    })
    expect(res.status).toBe(200)
    expect(
      (await getCurrentUser(new Headers({ cookie: cookieOf(res) })))?.email
    ).toBe("pw@mail.com")
  })

  test("a wrong password and an unknown email give the same 401", async () => {
    await addUser("pw@mail.com", ["password"])
    const wrong = await post("/sign-in/email", {
      email: "pw@mail.com",
      password: "wrong password 1234",
    })
    const unknown = await post("/sign-in/email", {
      email: "no@mail.com",
      password: "wrong password 1234",
    })
    expect(wrong.status).toBe(401)
    expect(unknown.status).toBe(401)
    expect(await wrong.json()).toEqual(await unknown.json())
  })

  test("hashes with Argon2id and a new salt each time", async () => {
    const a = await hashPassword(PASSWORD)
    const b = await hashPassword(PASSWORD)
    expect(a).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/)
    expect(a).not.toBe(b)
    await addUser("pw@mail.com", ["password"])
    const [row] = await db.select().from(accounts)
    expect(row!.password).toMatch(/^\$argon2id\$/)
  })
})

describe("passwords", () => {
  async function startReset(email: string) {
    await post("/email-otp/request-password-reset", { email })
    return lastCode()
  }

  test("must be 12 to 128 characters and not leaked", async () => {
    await addUser("pw@mail.com", ["password"])
    const otp = await startReset("pw@mail.com")
    const reset = (password: string) =>
      post("/email-otp/reset-password", { email: "pw@mail.com", otp, password })
    expect((await reset("a".repeat(11))).status).toBe(400)
    expect((await reset("a".repeat(129))).status).toBe(400)
    expect((await reset(LEAKED)).status).toBe(400)
    expect((await reset("a".repeat(128))).status).toBe(200)
  })

  test("reset works and ends all sessions", async () => {
    await addUser("pw@mail.com", ["password"])
    const cookie = await signIn("pw@mail.com")
    const otp = await startReset("pw@mail.com")
    expect(sendCodeEmail.mock.calls[0]![0].reason).toBe("password-reset")
    const res = await post("/email-otp/reset-password", {
      email: "pw@mail.com",
      otp,
      password: "a brand new password",
    })
    expect(res.status).toBe(200)
    expect(await getCurrentUser(new Headers({ cookie }))).toBeNull()
    const signedIn = await post("/sign-in/email", {
      email: "pw@mail.com",
      password: "a brand new password",
    })
    expect(signedIn.status).toBe(200)
  })

  test("reset gives 403 after 5 wrong tries", async () => {
    await addUser("pw@mail.com", ["password"])
    const otp = await startReset("pw@mail.com")
    const wrong = otp === "000000" ? "111111" : "000000"
    const body = { email: "pw@mail.com", password: "a brand new password" }
    for (let i = 0; i < 5; i++) {
      expect(
        (await post("/email-otp/reset-password", { ...body, otp: wrong }))
          .status
      ).toBe(400)
    }
    // The rate limit (5 tries) also stops the 6th try, so clear it first.
    await db.delete(rateLimits)
    expect(
      (await post("/email-otp/reset-password", { ...body, otp })).status
    ).toBe(403)
  })

  test("a Google-only or unknown email gets no reset code but a 200", async () => {
    await addUser("g@mail.com", ["google"])
    expect(
      (await post("/email-otp/request-password-reset", { email: "g@mail.com" }))
        .status
    ).toBe(200)
    expect(
      (await post("/email-otp/request-password-reset", { email: "x@mail.com" }))
        .status
    ).toBe(200)
    expect(sendCodeEmail).not.toHaveBeenCalled()
  })

  test("change works and ends the other sessions", async () => {
    const user = await addUser("pw@mail.com", ["password"])
    const first = await signIn("pw@mail.com")
    const second = await signIn("pw@mail.com")
    const change = (currentPassword: string, newPassword: string) =>
      post(
        "/change-password",
        { currentPassword, newPassword },
        { cookie: first }
      )

    expect(
      (await change("wrong password 12345", "a brand new password")).status
    ).toBe(400)
    expect((await change(PASSWORD, LEAKED)).status).toBe(400)
    const res = await change(PASSWORD, "a brand new password")
    expect(res.status).toBe(200)
    expect(await getCurrentUser(new Headers({ cookie: second }))).toBeNull()
    const left = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, user.id))
    expect(left).toHaveLength(1)
    expect(
      await getCurrentUser(new Headers({ cookie: cookieOf(res) }))
    ).not.toBeNull()
  })

  test("change needs a signed-in user", async () => {
    const res = await post("/change-password", {
      currentPassword: PASSWORD,
      newPassword: "a brand new password",
    })
    expect(res.status).toBe(401)
  })
})

describe("rate limits", () => {
  async function tooMany(path: string, body: object, max: number) {
    for (let i = 0; i < max; i++) {
      expect((await post(path, body)).status).not.toBe(429)
    }
    expect((await post(path, body)).status).toBe(429)
  }

  test("password sign-in: 10 tries, saved in the database", async () => {
    await tooMany(
      "/sign-in/email",
      { email: "a@mail.com", password: "wrong password 1234" },
      10
    )
    const rows = await db.select().from(rateLimits)
    expect(rows.length).toBeGreaterThan(0)
  })

  test("sending a code: 5 tries", async () => {
    await tooMany(
      "/email-otp/send-verification-otp",
      { email: "a@mail.com", type: "sign-in" },
      5
    )
  })

  test("checking a code: 10 tries", async () => {
    await tooMany(
      "/sign-in/email-otp",
      { email: "a@mail.com", otp: "123456" },
      10
    )
  })

  test("checking an email: 20 tries", async () => {
    await tooMany("/check-email", { email: "a@mail.com" }, 20)
  })

  test("requesting a reset: 5 tries", async () => {
    await tooMany(
      "/email-otp/request-password-reset",
      { email: "a@mail.com" },
      5
    )
  })

  test("resetting a password: 5 tries", async () => {
    const body = {
      email: "a@mail.com",
      otp: "123456",
      password: "a brand new password",
    }
    await tooMany("/email-otp/reset-password", body, 5)
  })

  test("deleting an account: 5 tries", async () => {
    await tooMany("/delete-user", { password: PASSWORD }, 5)
  })

  test("changing a password: 5 tries", async () => {
    const body = {
      currentPassword: PASSWORD,
      newPassword: "a brand new password",
    }
    await tooMany("/change-password", body, 5)
  })
})

describe("closed endpoints", () => {
  test("endpoints that are not in the docs are off", async () => {
    expect(
      (
        await post("/sign-up/email", {
          email: "a@mail.com",
          password: PASSWORD,
          name: "A",
        })
      ).status
    ).toBe(404)
    expect(
      (
        await post("/email-otp/verify-email", {
          email: "a@mail.com",
          otp: "123456",
        })
      ).status
    ).toBe(404)
    expect(
      (await post("/change-email", { newEmail: "b@mail.com" })).status
    ).toBe(404)
    expect(await db.select().from(users)).toHaveLength(0)
  })

  test("getCurrentUser gives null without a session", async () => {
    expect(await getCurrentUser(new Headers())).toBeNull()
  })

  test("sign-out answers 200", async () => {
    await addUser("pw@mail.com", ["password"])
    const cookie = await signIn("pw@mail.com")
    expect((await post("/sign-out", {}, { cookie })).status).toBe(200)
    expect(await getCurrentUser(new Headers({ cookie }))).toBeNull()
  })
})

describe("google", () => {
  const callbacks = {
    callbackURL: "/",
    newUserCallbackURL: "/sign-in/terms",
    errorCallbackURL: "/sign-in",
  }

  function profile(email: string, sub = "g-100") {
    googleProfile = {
      sub,
      email,
      email_verified: true,
      name: "Amy Chan",
      given_name: "Amy",
      family_name: "Chan",
      picture: "https://photos.example/amy.jpg",
    }
  }

  // Starts Google, then plays Google's answer. Returns the final redirect.
  async function goThroughGoogle(
    start: () => Promise<Response>,
    answer = "code=abc"
  ) {
    const started = await start()
    expect(started.status).toBe(200)
    const { url } = await started.json()
    const state = new URL(url).searchParams.get("state")
    return handleAuthRequest(
      new Request(
        `${ORIGIN}/api/auth/callback/google?${answer}&state=${state}`,
        {
          headers: { cookie: cookieOf(started) },
        }
      )
    )
  }

  // Signs in with an email code, so these tests do not need password hashing.
  async function signInWithCode(email: string) {
    await post("/email-otp/send-verification-otp", { email, type: "sign-in" })
    return cookieOf(
      await post("/sign-in/email-otp", { email, otp: lastCode() })
    )
  }

  // Gives a user a password row without hashing, which needs Node 26.
  async function addFakePassword(userId: string) {
    await db.insert(accounts).values({
      userId,
      providerId: "credential",
      accountId: userId,
      password: "not-a-real-hash",
    })
  }

  async function addPasswordUser(email: string) {
    const [user] = await db
      .insert(users)
      .values({ email, name: "Amy" })
      .returning()
    await addFakePassword(user!.id)
    return user!
  }

  const startSignIn = () =>
    post("/sign-in/social", { provider: "google", ...callbacks })

  test("opens Google's page with the callback address", async () => {
    const res = await startSignIn()
    const { url } = await res.json()
    const link = new URL(url)
    expect(link.origin).toBe("https://accounts.google.com")
    expect(link.searchParams.get("redirect_uri")).toBe(
      `${ORIGIN}/api/auth/callback/google`
    )
  })

  test("a new user gets the names from Google, no photo, and goes to terms", async () => {
    profile("new@mail.com")
    const res = await goThroughGoogle(startSignIn)
    expect(res.status).toBe(302)
    expect(res.headers.get("location")).toBe("/sign-in/terms")
    const [user] = await db.select().from(users)
    expect(user).toMatchObject({
      email: "new@mail.com",
      firstName: "Amy",
      lastName: "Chan",
      imageUrl: null,
      termsAcceptedAt: null,
    })
    const [account] = await db.select().from(accounts)
    expect(account!.providerId).toBe("google")
  })

  test("an old Google user goes straight to home", async () => {
    const user = await addUser("old@mail.com", ["google"])
    profile("old@mail.com", "g-1")
    const res = await goThroughGoogle(startSignIn)
    expect(res.headers.get("location")).toBe("/")
    expect(await db.select().from(users)).toHaveLength(1)
    const me = await getCurrentUser(new Headers({ cookie: cookieOf(res) }))
    expect(me?.id).toBe(user.id)
  })

  test("an email with an account but no Google goes back with an error", async () => {
    await addPasswordUser("pw@mail.com")
    profile("pw@mail.com")
    const res = await goThroughGoogle(startSignIn)
    const location = new URL(res.headers.get("location")!, ORIGIN)
    expect(location.pathname).toBe("/sign-in")
    expect(location.searchParams.get("error")).toBe("account_not_linked")
    expect(res.headers.getSetCookie().join()).not.toContain("session_token")
    const found = await db.select().from(accounts)
    expect(found.map((a) => a.providerId)).toEqual(["credential"])
  })

  test("cancelling at Google goes back with an error", async () => {
    const res = await goThroughGoogle(startSignIn, "error=access_denied")
    const location = new URL(res.headers.get("location")!, ORIGIN)
    expect(location.pathname).toBe("/sign-in")
    expect(location.searchParams.get("error")).toBeTruthy()
  })

  test("a user with a password can turn on Google", async () => {
    const user = await addUser("pw@mail.com", [])
    const cookie = await signInWithCode("pw@mail.com")
    await addFakePassword(user.id)
    profile("pw@mail.com")
    const res = await goThroughGoogle(() =>
      post("/link-social", { provider: "google", callbackURL: "/" }, { cookie })
    )
    expect(res.headers.get("location")).toBe("/")
    const found = await db.select().from(accounts)
    expect(found.map((a) => a.providerId).sort()).toEqual([
      "credential",
      "google",
    ])
    expect(found.every((a) => a.userId === user.id)).toBe(true)
  })

  test("a Google account with a different email is refused", async () => {
    const user = await addUser("pw@mail.com", [])
    const cookie = await signInWithCode("pw@mail.com")
    await addFakePassword(user.id)
    profile("other@mail.com")
    const res = await goThroughGoogle(() =>
      post("/link-social", { provider: "google", callbackURL: "/" }, { cookie })
    )
    expect(
      new URL(res.headers.get("location")!, ORIGIN).searchParams.get("error")
    ).toBe("email_does_not_match")
    const found = await db.select().from(accounts)
    expect(found.map((a) => a.providerId)).toEqual(["credential"])
  })

  test("link-social needs a signed-in user", async () => {
    const res = await post("/link-social", { provider: "google" })
    expect(res.status).toBe(401)
  })
})

describe("delete account", () => {
  // Gives the user a row of every kind, linked both ways with another member.
  async function addData(userId: string, otherId: string, songId: number) {
    await db.insert(userInterests).values({ userId, name: "Jazz" })
    await db.insert(follows).values([
      { followerId: userId, followedId: otherId },
      { followerId: otherId, followedId: userId },
    ])
    await db.insert(blocks).values([
      { blockerId: userId, blockedId: otherId },
      { blockerId: otherId, blockedId: userId },
    ])
    await db.insert(likes).values({ userId, songId })
    await db.insert(listens).values({ userId, songId })
    await db.insert(reviewDrafts).values({ userId, songId })
    const written = await db
      .insert(reviews)
      .values(
        [userId, otherId].map((id) => ({
          userId: id,
          songId,
          rating: "4",
          text: "Good",
        }))
      )
      .returning()
    const lists = await db
      .insert(playlists)
      .values([userId, otherId].map((id) => ({ userId: id, name: "Mix" })))
      .returning()
    const [ownReview, otherReview] = written
    const [ownList, otherList] = lists
    await db.insert(reviewLikes).values([
      { userId, reviewId: otherReview!.id },
      { userId: otherId, reviewId: ownReview!.id },
    ])
    await db
      .insert(playlistSongs)
      .values(
        lists.map((list) => ({ playlistId: list.id, songId, position: 1 }))
      )
    await db.insert(playlistSaves).values([
      { userId, playlistId: otherList!.id },
      { userId: otherId, playlistId: ownList!.id },
    ])
    await db.insert(notifications).values([
      { userId, actorId: otherId, type: "follow" },
      { userId: otherId, actorId: userId, type: "follow" },
    ])
    await db.insert(recentSearches).values([
      { userId, songId },
      { userId: otherId, playlistId: ownList!.id },
    ])
  }

  // How many rows of each table still exist.
  async function countRows() {
    const tables = {
      users,
      accounts,
      sessions,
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
    }
    const counts: Record<string, number> = {}
    for (const [name, table] of Object.entries(tables)) {
      counts[name] = await db.$count(table)
    }
    return counts
  }

  async function addPicture(userId: string) {
    const { imageUrl } = createPictureUpload(userId, {
      type: "image/png",
      size: 10,
    })!
    await db.update(users).set({ imageUrl }).where(eq(users.id, userId))
    return new URL(imageUrl).pathname
  }

  test("removes everything of the user and nothing of others", async () => {
    const user = await addUser("pw@mail.com", ["password", "google"])
    const other = await addUser("other@mail.com", [])
    const [song] = await db
      .insert(songs)
      .values({ songName: "Delete test", releaseDate: "2020-01-01" })
      .returning()
    const cookie = await signIn("pw@mail.com")
    await addData(user.id, other.id, song!.id)
    const picture = await addPicture(user.id)

    const res = await post("/delete-user", { password: PASSWORD }, { cookie })

    expect(res.status).toBe(200)
    expect(await countRows()).toEqual({
      users: 1,
      accounts: 0,
      sessions: 0,
      userInterests: 0,
      follows: 0,
      blocks: 0,
      likes: 0,
      listens: 0,
      reviews: 1,
      reviewDrafts: 0,
      reviewLikes: 0,
      playlists: 1,
      playlistSongs: 1,
      playlistSaves: 0,
      notifications: 0,
      recentSearches: 0,
    })
    expect(removedFiles).toEqual([`/bucket${picture}`])
    expect(res.headers.getSetCookie().join()).toContain("session_token=;")
    expect(await getCurrentUser(new Headers({ cookie }))).toBeNull()

    // The shared song is not part of the test data of other files.
    await db.execute(sql`truncate public.users cascade`)
    await db.delete(songs).where(eq(songs.id, song!.id))
  })

  test("a failed picture removal does not stop the deletion", async () => {
    const user = await addUser("pw@mail.com", ["password"])
    const cookie = await signIn("pw@mail.com")
    await addPicture(user.id)
    storageDown = true
    const log = vi.spyOn(console, "error").mockImplementation(() => {})

    const res = await post("/delete-user", { password: PASSWORD }, { cookie })

    expect(res.status).toBe(200)
    expect(await db.select().from(users)).toHaveLength(0)
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })

  test.each([
    ["no password", {}, "PASSWORD_REQUIRED"],
    ["an empty password", { password: "" }, "PASSWORD_REQUIRED"],
    [
      "a wrong password",
      { password: "wrong password 1234" },
      "INVALID_PASSWORD",
    ],
  ])("a user with a password gets 400 for %s", async (_name, body, code) => {
    await addUser("pw@mail.com", ["password", "google"])
    const cookie = await signIn("pw@mail.com")
    const res = await post("/delete-user", body, { cookie })
    expect(res.status).toBe(400)
    expect((await res.json()).code).toBe(code)
    expect(await db.select().from(users)).toHaveLength(1)
  })

  // Signs a Google-only user in, so many days ago.
  async function signInGoogleOnly(daysAgo: number) {
    const user = await addUser("g@mail.com", ["password"])
    const cookie = await signIn("g@mail.com")
    await db.delete(accounts)
    await db
      .insert(accounts)
      .values({ userId: user.id, providerId: "google", accountId: "g-1" })
    await db
      .update(sessions)
      .set({ createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000) })
    return cookie
  }

  test("a Google-only user who just signed in deletes without a password", async () => {
    const cookie = await signInGoogleOnly(0)
    expect((await post("/delete-user", {}, { cookie })).status).toBe(200)
    expect(await db.select().from(users)).toHaveLength(0)
  })

  test("a Google-only user who signed in 2 days ago must sign in again", async () => {
    const cookie = await signInGoogleOnly(2)
    const res = await post("/delete-user", {}, { cookie })
    expect(res.status).toBe(400)
    expect((await res.json()).code).toBe("SESSION_EXPIRED")
    expect(await db.select().from(users)).toHaveLength(1)
  })

  test("needs a signed-in user", async () => {
    expect((await post("/delete-user", {})).status).toBe(401)
  })
})
