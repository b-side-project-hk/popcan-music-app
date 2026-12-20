import { createAuthEndpoint } from "better-auth/api"
import { z } from "zod"

export const checkEmail = createAuthEndpoint(
  "/check-email",
  { method: "POST", body: z.object({ email: z.email() }) },
  async (ctx) => {
    const found = await ctx.context.internalAdapter.findUserByEmail(
      ctx.body.email.toLowerCase(),
      { includeAccounts: true }
    )
    const accounts = found?.accounts ?? []
    const hasPassword = accounts.some((a) => a.providerId === "credential")
    const hasGoogle = accounts.some((a) => a.providerId === "google")

    if (hasPassword) return ctx.json({ method: "password" })
    if (hasGoogle) return ctx.json({ method: "google" })
    return ctx.json({ method: "new" })
  }
)
