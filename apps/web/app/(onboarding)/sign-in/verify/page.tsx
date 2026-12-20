import { redirect } from "next/navigation"

import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"
import { getSignInStep } from "@/lib/sign-in-step"

import { Logo } from "../../logo"
import { CodeForm } from "./code-form"
import { PasswordForm } from "./password-form"

export default async function VerifyPage() {
  const { step, email } = await getSignInStep()
  if (step !== "/sign-in" && step !== "/sign-in/verify") redirect(step ?? "/")

  const text = getText(await getRequestLanguage()).signIn
  const needsPassword = step === "/sign-in/verify"

  return (
    <>
      <Logo />
      <h1 className="mt-7 max-w-xs text-center text-xl tracking-[-0.01em] text-balance text-muted-foreground">
        {needsPassword ? text.passwordTitle : text.verifyTitle}
      </h1>

      <div className="mt-12 flex w-full max-w-sm flex-col gap-3">
        {needsPassword ? <PasswordForm email={email ?? ""} /> : <CodeForm />}
      </div>
    </>
  )
}
