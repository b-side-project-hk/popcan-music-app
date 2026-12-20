import { redirect } from "next/navigation"

import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"
import { getSignInStep } from "@/lib/sign-in-step"

import { Logo } from "../logo"
import { EmailForm } from "./email-form"

export default async function SignInPage() {
  const { step } = await getSignInStep()
  if (step !== "/sign-in") redirect(step ?? "/")

  const text = getText(await getRequestLanguage())

  return (
    <>
      <Logo />
      <h1 className="mt-7 text-center text-xl tracking-[-0.01em] text-muted-foreground">
        {text.signIn.title}
      </h1>
      <EmailForm />
    </>
  )
}
