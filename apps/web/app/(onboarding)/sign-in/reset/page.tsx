import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"

import { Logo } from "../../logo"
import { ResetForm } from "./reset-form"

export default async function ResetPage() {
  const text = getText(await getRequestLanguage()).signIn

  return (
    <>
      <Logo />
      <h1 className="mt-7 max-w-xs text-center text-xl tracking-[-0.01em] text-balance text-muted-foreground">
        {text.resetTitle}
      </h1>

      <div className="mt-12 flex w-full max-w-sm flex-col gap-3">
        <ResetForm />
      </div>
    </>
  )
}
