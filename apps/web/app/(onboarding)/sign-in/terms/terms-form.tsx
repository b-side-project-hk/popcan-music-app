"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { Language } from "@workspace/shared/i18n"
import { PRIVACY } from "@workspace/shared/legal/privacy"
import { TERMS } from "@workspace/shared/legal/terms"
import { Button } from "@workspace/ui/components/button"
import { LegalDialog } from "@/components/legal-dialog"
import { useText } from "@/components/text-provider"

export function TermsForm({ language }: { language: Language }) {
  const router = useRouter()
  const text = useText().signIn
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError("")
    setBusy(true)
    try {
      const response = await fetch("/api/me/terms", { method: "POST" })
      if (response.ok) return router.push("/sign-in/name")
    } catch {
      // The error below covers it.
    }
    setError(text.failed)
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="flex flex-col">
      <label className="mt-6 flex items-start gap-3 text-muted-foreground">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-am-brand"
        />
        <span>
          {text.agreePrefix}{" "}
          <LegalDialog
            label={text.termsLink}
            title={text.termsTitle}
            sections={TERMS[language]}
          />{" "}
          {text.agreeMiddle}{" "}
          <LegalDialog
            label={text.privacyLink}
            title={text.privacyTitle}
            sections={PRIVACY[language]}
          />
          {text.agreeSuffix}
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={!agreed || busy}
        className="mt-6 h-10 rounded-full"
      >
        {text.acceptAndContinue}
      </Button>
    </form>
  )
}
