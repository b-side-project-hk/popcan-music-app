"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { CODE_LENGTH } from "@workspace/shared/schemas/limits"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"
import { authClient } from "@/lib/auth-client"

import { CodeBoxes, useSavedEmail } from "../code-boxes"
import { EMAIL_KEY } from "../email-key"

const RESEND_SECONDS = 30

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
        <CodeBoxes code={code} onChange={setCode} />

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
