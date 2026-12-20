"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { CODE_LENGTH } from "@workspace/shared/schemas/limits"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"
import { authClient } from "@/lib/auth-client"

import { EMAIL_KEY } from "../email-key"

const RESEND_SECONDS = 30

// The email is null while the server renders, and "" when none is saved.
function useSavedEmail(): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem(EMAIL_KEY) ?? "",
    () => null
  )
}

export function CodeForm() {
  const router = useRouter()
  const text = useText().signIn
  const email = useSavedEmail()
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (email === "") router.replace("/sign-in")
  }, [email, router])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  // Keeps typing at the end, where the blinking caret is drawn
  function keepCaretAtEnd({
    currentTarget: input,
  }: React.SyntheticEvent<HTMLInputElement>) {
    if (input.selectionStart === input.selectionEnd) {
      input.setSelectionRange(input.value.length, input.value.length)
    }
  }

  async function confirm(event: React.FormEvent) {
    event.preventDefault()
    if (!email) return
    setError("")
    setNotice("")
    setBusy(true)
    try {
      const result = await authClient.signIn.emailOtp({ email, otp: code })
      if (!result.error) {
        sessionStorage.removeItem(EMAIL_KEY)
        return router.refresh()
      }
      const { status, code: errorCode } = result.error
      if (status === 403) setError(text.tooManyCodeTries)
      else if (status === 429) setError(text.tooManyTries)
      else if (errorCode === "OTP_EXPIRED") setError(text.oldCode)
      else if (status === 400) setError(text.wrongCode)
      else setError(text.failed)
    } catch {
      setError(text.failed)
    }
    setBusy(false)
  }

  async function resend() {
    if (!email) return
    setError("")
    setNotice("")
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      })
      if (result.error) {
        return setError(
          result.error.status === 429 ? text.tooManyTries : text.failed
        )
      }
      setCode("")
      setNotice(text.resent)
      setSecondsLeft(RESEND_SECONDS)
    } catch {
      setError(text.failed)
    }
  }

  return (
    <>
      {email && (
        <p className="text-center text-sm font-medium text-foreground">
          {email}
        </p>
      )}
      <form onSubmit={confirm} className="flex flex-col gap-3">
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
              setCode(
                event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH)
              )
            }
            onClick={keepCaretAtEnd}
            onKeyUp={keepCaretAtEnd}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={text.codeLabel}
            autoFocus
            className="absolute inset-0 text-base opacity-0"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && <p className="text-sm text-muted-foreground">{notice}</p>}

        <Button
          type="submit"
          className="h-10 rounded-full"
          disabled={code.length < CODE_LENGTH || busy}
        >
          {text.confirm}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={resend}
          disabled={secondsLeft > 0}
          className="h-10 rounded-full bg-foreground/10 hover:bg-foreground/15"
        >
          {secondsLeft > 0
            ? text.resendIn.replace("{seconds}", String(secondsLeft))
            : text.resend}
        </Button>
      </form>
      <Link
        href="/sign-in"
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "self-start text-muted-foreground"
        )}
      >
        <ArrowLeft />
        {text.back}
      </Link>
    </>
  )
}
