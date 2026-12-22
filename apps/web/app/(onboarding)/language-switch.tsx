"use client"

import { useRouter } from "next/navigation"

import type { Language } from "@workspace/shared/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"
import { saveLanguageCookie } from "@/lib/language-cookie"

export function LanguageSwitch({ current }: { current: Language }) {
  const router = useRouter()
  const text = useText()
  const options: Language[] = ["en", "zh-Hant"]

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
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={current === option}
          onClick={() => choose(option)}
          className={cn(
            "rounded-full px-3 py-1 text-muted-foreground hover:text-foreground any-pointer-coarse:min-h-10",
            current === option && "bg-foreground/10 text-foreground"
          )}
        >
          {text.settings.languages[option]}
        </button>
      ))}
    </div>
  )
}
