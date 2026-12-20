import { redirect } from "next/navigation"

import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"
import { getSignInStep } from "@/lib/sign-in-step"

import { Logo } from "../../logo"
import { TermsForm } from "./terms-form"

export default async function TermsPage() {
  const { step } = await getSignInStep()
  if (step !== "/sign-in/terms") redirect(step ?? "/")

  const language = await getRequestLanguage()
  const text = getText(language).signIn

  return (
    <>
      <Logo />
      <div className="mt-12 flex w-full max-w-sm flex-col">
        <h1 className="text-2xl font-semibold tracking-[-0.01em] text-am-label">
          {text.termsTitle}
        </h1>
        <p className="mt-2 text-muted-foreground">{text.termsIntro}</p>
        <TermsForm language={language} />
      </div>
    </>
  )
}
