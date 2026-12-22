"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import {
  CODE_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@workspace/shared/schemas/limits"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"
import { authClient } from "@/lib/auth-client"

import { CodeBoxes, useSavedEmail } from "../code-boxes"
import { EMAIL_KEY } from "../email-key"

const RESEND_SECONDS = 30

export function ResetForm() {
  const router = useRouter()
  const text = useText().signIn
  const email = useSavedEmail()
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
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

  function getResetError(status: number, errorCode: string | undefined) {
    if (status === 403) return text.tooManyCodeTries
    if (status === 429) return text.tooManyTries
    if (errorCode === "OTP_EXPIRED") return text.oldCode
    if (errorCode === "PASSWORD_COMPROMISED") return text.passwordWeak
    if (errorCode === "PASSWORD_TOO_SHORT") {
      return text.passwordTooShort.replace("{min}", String(MIN_PASSWORD_LENGTH))
    }
    if (errorCode === "PASSWORD_TOO_LONG") {
      return text.passwordTooLong.replace("{max}", String(MAX_PASSWORD_LENGTH))
    }
    return status === 400 ? text.wrongCode : text.failed
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!email) return
    if (password.length < MIN_PASSWORD_LENGTH) {
      return setError(
        text.passwordTooShort.replace("{min}", String(MIN_PASSWORD_LENGTH))
      )
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
      return setError(
        text.passwordTooLong.replace("{max}", String(MAX_PASSWORD_LENGTH))
      )
    }

    setError("")
    setNotice("")
    setBusy(true)
    try {
      const reset = await authClient.emailOtp.resetPassword({
        email,
        otp: code,
        password,
      })
      if (reset.error) {
        setError(getResetError(reset.error.status, reset.error.code))
      } else {
        const signedIn = await authClient.signIn.email({ email, password })
        sessionStorage.removeItem(EMAIL_KEY)
        // The password is saved even if this sign-in fails, so go to sign-in.
        if (signedIn.error) return router.push("/sign-in")
        return router.push("/")
      }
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
      const result = await authClient.emailOtp.requestPasswordReset({ email })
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
      <form onSubmit={submit} className="flex flex-col gap-3">
        <CodeBoxes code={code} onChange={setCode} />
        <input
          type="hidden"
          value={email ?? ""}
          autoComplete="username"
          readOnly
        />
        <Input
          type="password"
          required
          aria-label={text.newPasswordLabel}
          placeholder={text.newPasswordPlaceholder}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-10 rounded-2xl px-4 shadow-sm"
        />
        <p className="text-sm text-muted-foreground">
          {text.passwordHint.replace("{min}", String(MIN_PASSWORD_LENGTH))}
        </p>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && <p className="text-sm text-muted-foreground">{notice}</p>}

        <Button
          type="submit"
          className="h-10 rounded-full"
          disabled={code.length < CODE_LENGTH || !password || busy}
        >
          {text.resetPassword}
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
