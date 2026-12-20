"use client"

import { useRouter } from "next/navigation"

import { LANGUAGE_COOKIE, type Language } from "@workspace/shared/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"

const COOKIE_SECONDS = 60 * 60 * 24 * 365

const OPTIONS: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "zh-Hant", label: "繁體中文" },
]

function saveLanguageCookie(language: Language) {
  return cookieStore.set({
    name: LANGUAGE_COOKIE,
    value: language,
    path: "/",
    expires: Date.now() + COOKIE_SECONDS * 1000,
  })
}

export function LanguageSwitch({ current }: { current: Language }) {
  const router = useRouter()
  const text = useText()

  async function choose(language: Language) {
    await saveLanguageCookie(language)
    // A signed-in user keeps the language in the account. Others get 401.
    await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language }),
    })
    router.refresh()
  }

  return (
    <div
      role="group"
      aria-label={text.signIn.language}
      className="absolute top-4 right-4 flex gap-1 text-sm"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={current === option.value}
          onClick={() => choose(option.value)}
          className={cn(
            "rounded-full px-3 py-1 text-muted-foreground hover:text-foreground",
            current === option.value && "bg-foreground/10 text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
