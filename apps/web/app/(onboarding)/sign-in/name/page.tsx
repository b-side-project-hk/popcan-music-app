import { redirect } from "next/navigation"

import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"
import { getSignInStep } from "@/lib/sign-in-step"

import { NameForm } from "./name-form"

export default async function NamePage() {
  const { step } = await getSignInStep()
  if (step !== "/sign-in/name") redirect(step ?? "/")

  const text = getText(await getRequestLanguage()).signIn

  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-[-0.01em] text-am-label">
        {text.nameTitle}
      </h1>
      <p className="mt-3 max-w-sm text-center text-balance text-muted-foreground">
        {text.nameIntro}
      </p>
      <NameForm />
    </>
  )
}
