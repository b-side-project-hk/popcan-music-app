"use client"

import { useState } from "react"
import Form from "next/form"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

const CODE_LENGTH = 6

export function CodeForm() {
  const [code, setCode] = useState("")

  // Keeps typing at the end, where the blinking caret is drawn
  function keepCaretAtEnd({
    currentTarget: input,
  }: React.SyntheticEvent<HTMLInputElement>) {
    if (input.selectionStart === input.selectionEnd) {
      input.setSelectionRange(input.value.length, input.value.length)
    }
  }

  return (
    <Form action="/sign-in/terms" className="flex flex-col gap-3">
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
            setCode(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH))
          }
          onClick={keepCaretAtEnd}
          onKeyUp={keepCaretAtEnd}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="6-digit code"
          autoFocus
          className="absolute inset-0 text-base opacity-0"
        />
      </div>

      <Button
        type="submit"
        className="h-10 rounded-full"
        disabled={code.length < CODE_LENGTH}
      >
        Confirm
      </Button>
      <Button
        variant="secondary"
        className="h-10 rounded-full bg-foreground/10 hover:bg-foreground/15"
      >
        Resend
      </Button>
    </Form>
  )
}
