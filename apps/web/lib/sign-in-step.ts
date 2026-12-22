import { redirect } from "next/navigation"

import { getDb } from "@workspace/shared/db/client"
import { getMe } from "@workspace/shared/db/me"
import type { Me } from "@workspace/shared/types"
import { getSessionUser } from "@/lib/session"

export type SignInStep =
  | "/sign-in"
  | "/sign-in/verify"
  | "/sign-in/terms"
  | "/sign-in/name"

// Returns the page the user still has to finish, or null when all is done.
export function findSignInStep(me: Me | null): SignInStep | null {
  if (!me) return "/sign-in"
  if (me.signInMethods.length === 0) return "/sign-in/verify"
  if (!me.termsAccepted) return "/sign-in/terms"
  if (!me.firstName) return "/sign-in/name"
  return null
}

export async function getSignInStep(): Promise<{
  step: SignInStep | null
  email: string | null
}> {
  const user = await getSessionUser()
  const me = user ? await getMe(getDb(), user.id) : null
  return { step: findSignInStep(me), email: me?.email ?? null }
}

// Sends a signed-in user with a missing step to that step.
export async function redirectToMissingStep(): Promise<void> {
  const { step } = await getSignInStep()
  if (step && step !== "/sign-in") redirect(step)
}

// Sends a signed-out user to sign-in, and any other user to the missing step.
export async function redirectToSignIn(): Promise<void> {
  const { step } = await getSignInStep()
  if (step) redirect(step)
}
