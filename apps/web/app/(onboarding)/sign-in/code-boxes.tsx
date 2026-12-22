"use client"

import { useSyncExternalStore } from "react"

import { CODE_LENGTH } from "@workspace/shared/schemas/limits"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"

import { EMAIL_KEY } from "./email-key"

// The email is null while the server renders, and "" when none is saved.
export function useSavedEmail(): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem(EMAIL_KEY) ?? "",
    () => null
  )
}

// Keeps typing at the end, where the blinking caret is drawn
function keepCaretAtEnd({
  currentTarget: input,
}: React.SyntheticEvent<HTMLInputElement>) {
  if (input.selectionStart === input.selectionEnd) {
    input.setSelectionRange(input.value.length, input.value.length)
  }
}

export function CodeBoxes({
  code,
  onChange,
  autoFocus = true,
}: {
  code: string
  onChange: (code: string) => void
  autoFocus?: boolean
}) {
  const text = useText().signIn

  return (
    <div className="group relative grid grid-cols-6 gap-2">
      {Array.from({ length: CODE_LENGTH }, (_, index) => (
        <div
          key={index}
          aria-hidden
          className={cn(
            "flex aspect-square items-center justify-center rounded-2xl border border-border bg-background text-2xl shadow-sm",
            index === Math.min(code.length, CODE_LENGTH - 1) &&
              "group-focus-within:border-ring group-focus-within:ring-3 group-focus-within:ring-ring/50"
          )}
        >
          {code[index]}
          {index === code.length && (
            <span className="hidden h-6 w-px animate-caret-blink bg-foreground group-focus-within:block" />
          )}
        </div>
      ))}
      {/* One invisible input over the boxes, so paste and SMS/email autofill work natively */}
      <input
        value={code}
        onChange={(event) =>
          onChange(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH))
        }
        onClick={keepCaretAtEnd}
        onKeyUp={keepCaretAtEnd}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={text.codeLabel}
        autoFocus={autoFocus}
        className="absolute inset-0 text-base opacity-0"
      />
    </div>
  )
}
