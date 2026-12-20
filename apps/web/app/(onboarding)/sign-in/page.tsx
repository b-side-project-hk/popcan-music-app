import { redirect } from "next/navigation"

import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"
import { getSignInStep } from "@/lib/sign-in-step"

import { Logo } from "../logo"
import { EmailForm } from "./email-form"

const GOOGLE_ERRORS: Record<string, "googleExists" | "googleCancelled"> = {
  account_not_linked: "googleExists",
  access_denied: "googleCancelled",
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { step } = await getSignInStep()
  if (step !== "/sign-in") redirect(step ?? "/")

  const text = getText(await getRequestLanguage())
  const { error } = await searchParams
  const googleError = error
    ? text.signIn[GOOGLE_ERRORS[error] ?? "googleFailed"]
    : ""

  return (
    <>
      <Logo />
      <h1 className="mt-7 text-center text-xl tracking-[-0.01em] text-muted-foreground">
        {text.signIn.title}
      </h1>
      <EmailForm initialError={googleError} />
    </>
  )
}
