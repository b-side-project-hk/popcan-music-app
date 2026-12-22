import { betterAuth } from "better-auth"
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { emailOTP } from "better-auth/plugins/email-otp"
import {
  haveIBeenPwned,
  isPasswordCompromised,
} from "better-auth/plugins/haveibeenpwned"

import { checkEmail } from "@workspace/shared/auth/check-email"
import { hashPassword, verifyPassword } from "@workspace/shared/auth/password"
import {
  CODE_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@workspace/shared/schemas/limits"
import { getDb } from "@workspace/shared/db/client"
import {
  accounts,
  rateLimits,
  sessions,
  users,
  verifications,
} from "@workspace/shared/db/schema"
import { sendCodeEmail } from "@workspace/shared/email/send-code-email"
import { getLanguage, LANGUAGE_COOKIE } from "@workspace/shared/i18n"
import { deletePicture } from "@workspace/shared/storage/picture"

const CODE_MINUTES = 10
const CODE_TRIES = 5

// Limits are { window in seconds, max tries }.
const RATE_LIMITS = {
  "/sign-in/email": { window: 5 * 60, max: 10 },
  "/email-otp/send-verification-otp": { window: 10 * 60, max: 5 },
  "/email-otp/request-password-reset": { window: 10 * 60, max: 5 },
  "/sign-in/email-otp": { window: 10 * 60, max: 10 },
  "/check-email": { window: 60, max: 20 },
  "/email-otp/reset-password": { window: 10 * 60, max: 5 },
  "/change-password": { window: 10 * 60, max: 5 },
  "/sign-in/social": { window: 5 * 60, max: 10 },
  "/link-social": { window: 5 * 60, max: 10 },
  "/delete-user": { window: 10 * 60, max: 5 },
}

// Other Better Auth endpoints stay closed.
const OPEN_PATHS = [
  ...Object.keys(RATE_LIMITS),
  "/sign-out",
  "/callback/google",
]

function createAuth() {
  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: users,
        session: sessions,
        account: accounts,
        verification: verifications,
        rateLimit: rateLimits,
      },
    }),
    advanced: { database: { generateId: "uuid" } },
    user: {
      fields: { image: "imageUrl" },
      additionalFields: {
        language: { type: "string", required: false, input: false },
        firstName: { type: "string", required: false },
        lastName: { type: "string", required: false },
      },
      deleteUser: {
        enabled: true,
        // The database removes the user's rows. The picture is in R2.
        afterDelete: async (user) => {
          if (user.image) await deletePicture(user.id, user.image)
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      revokeSessionsOnPasswordReset: true,
      password: {
        hash: hashPassword,
        verify: ({ hash, password }) => verifyPassword(password, hash),
      },
    },
    // Missing keys switch Google off, so the app still starts.
    socialProviders: process.env.GOOGLE_CLIENT_ID
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
            // Only the names are saved, not the photo.
            mapProfileToUser: (profile) => ({
              firstName: profile.given_name,
              lastName: profile.family_name,
              image: undefined,
            }),
          },
        }
      : {},
    account: { accountLinking: { disableImplicitLinking: true } },
    rateLimit: { enabled: true, storage: "database", customRules: RATE_LIMITS },
    databaseHooks: {
      user: {
        create: {
          before: async (user, ctx) => ({
            data: {
              ...user,
              // A sign-up request must not choose the picture link.
              image: null,
              language: getLanguage(
                ctx?.getCookie(LANGUAGE_COOKIE) ?? undefined
              ),
            },
          }),
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        // Better Auth alone lets a fresh session delete without the password.
        if (ctx.path === "/delete-user" && !ctx.body?.password) {
          const session = await getSessionFromCtx(ctx)
          const account =
            session &&
            (await ctx.context.internalAdapter.findCredentialAccount(
              session.user.id
            ))
          if (account?.password) {
            throw new APIError("BAD_REQUEST", {
              code: "PASSWORD_REQUIRED",
              message: "Password is required",
            })
          }
        }
        // A password change always ends the other sessions.
        if (ctx.path !== "/change-password") return
        return {
          context: { ...ctx, body: { ...ctx.body, revokeOtherSessions: true } },
        }
      }),
    },
    plugins: [
      { id: "check-email", endpoints: { checkEmail } },
      emailOTP({
        otpLength: CODE_LENGTH,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: CODE_TRIES,
        storeOTP: "hashed",
        sendVerificationOTP: async ({ email, otp, type }, ctx) => {
          if (type !== "sign-in" && type !== "forget-password") return
          const found = await ctx?.context.internalAdapter.findUserByEmail(
            email,
            { includeAccounts: true }
          )
          const methods = (found?.accounts ?? []).map((a) => a.providerId)
          const hasPassword = methods.includes("credential")
          const hasGoogle = methods.includes("google")
          // Sign-in codes are only for new emails. Google-only users cannot reset.
          if (type === "sign-in" && (hasPassword || hasGoogle)) return
          if (type === "forget-password" && hasGoogle && !hasPassword) return

          await sendCodeEmail({
            to: email,
            code: otp,
            reason: type === "sign-in" ? "sign-up" : "password-reset",
            language: getLanguage(ctx?.getCookie(LANGUAGE_COOKIE) ?? undefined),
          })
        },
      }),
      haveIBeenPwned(),
    ],
  })
}

let auth: ReturnType<typeof createAuth> | undefined

// Created on first use, so a build without env vars still passes.
function getAuth() {
  auth ??= createAuth()
  return auth
}

export async function handleAuthRequest(request: Request): Promise<Response> {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth/, "")
  if (!OPEN_PATHS.includes(path)) {
    return Response.json({ message: "Not found" }, { status: 404 })
  }
  return getAuth().handler(request)
}

// Returns the signed-in user, or null.
export async function getCurrentUser(headers: Headers) {
  const session = await getAuth().api.getSession({ headers })
  return session?.user ?? null
}

// Saves a first password. Returns false when it is weak, leaked or not the first.
export async function setFirstPassword(
  headers: Headers,
  newPassword: string
): Promise<boolean> {
  if (await isPasswordCompromised(newPassword)) return false
  try {
    await getAuth().api.setPassword({ headers, body: { newPassword } })
    return true
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 400) return false
    throw error
  }
}
