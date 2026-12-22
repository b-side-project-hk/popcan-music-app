"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useText } from "@/components/text-provider"
import { authClient } from "@/lib/auth-client"

import { EMAIL_KEY } from "./email-key"

type Method = "password" | "google" | "new"

export function EmailForm({ initialError }: { initialError: string }) {
  const router = useRouter()
  const text = useText().signIn
  const [email, setEmail] = useState("")
  const [method, setMethod] = useState<Method | null>(null)
  const [password, setPassword] = useState("")
  const [error, setError] = useState(initialError)
  const [busy, setBusy] = useState(false)

  function changeEmail(value: string) {
    setEmail(value)
    setMethod(null)
    setError("")
  }

  async function checkEmail() {
    const response = await fetch("/api/auth/check-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
    if (response.status === 429) return setError(text.tooManyTries)
    if (!response.ok) return setError(text.failed)

    const found: { method: Method } = await response.json()
    setMethod(found.method)
    if (found.method === "google") return setError(text.googleOnly)
    if (found.method === "new") {
      const sent = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      })
      if (sent.error) {
        return setError(
          sent.error.status === 429 ? text.tooManyTries : text.failed
        )
      }
      sessionStorage.setItem(EMAIL_KEY, email)
      router.push("/sign-in/verify")
    }
  }

  async function signIn() {
    const result = await authClient.signIn.email({ email, password })
    if (result.error) {
      return setError(
        result.error.status === 429 ? text.tooManyTries : text.wrongPassword
      )
    }
    router.push("/")
    router.refresh()
  }

  async function forgotPassword() {
    setError("")
    setBusy(true)
    try {
      const sent = await authClient.emailOtp.requestPasswordReset({ email })
      if (sent.error) {
        setError(sent.error.status === 429 ? text.tooManyTries : text.failed)
      } else {
        sessionStorage.setItem(EMAIL_KEY, email)
        router.push("/sign-in/reset")
        return
      }
    } catch {
      setError(text.failed)
    }
    setBusy(false)
  }

  async function continueWithGoogle() {
    setError("")
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
      newUserCallbackURL: "/sign-in/terms",
      errorCallbackURL: "/sign-in",
    })
    if (result.error) {
      setError(
        result.error.status === 429 ? text.tooManyTries : text.googleFailed
      )
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError("")
    setBusy(true)
    try {
      await (method === "password" ? signIn() : checkEmail())
    } catch {
      setError(text.failed)
    }
    setBusy(false)
  }

  return (
    <div className="mt-12 flex w-full max-w-sm flex-col gap-3">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Input
          type="email"
          required
          aria-label={text.emailLabel}
          placeholder={text.emailPlaceholder}
          autoComplete="username"
          value={email}
          onChange={(event) => changeEmail(event.target.value)}
          className="h-10 rounded-2xl px-4 shadow-sm"
        />
        {method === "password" && (
          <Input
            type="password"
            required
            autoFocus
            aria-label={text.passwordLabel}
            placeholder={text.passwordPlaceholder}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-10 rounded-2xl px-4 shadow-sm"
          />
        )}
        {method === "password" && (
          <button
            type="button"
            onClick={forgotPassword}
            disabled={busy}
            className="self-start text-sm text-muted-foreground hover:text-foreground any-pointer-coarse:min-h-10"
          >
            {text.forgotPassword}
          </button>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button
          type="submit"
          variant="secondary"
          disabled={busy}
          className="h-10 rounded-full bg-foreground/10 hover:bg-foreground/15"
        >
          {method === "password" ? text.logIn : text.continueWithEmail}
        </Button>
      </form>

      <div className="my-3 flex items-center gap-6 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {text.or}
      </div>

      <Button onClick={continueWithGoogle} className="h-10 rounded-full">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
        </svg>
        {text.continueWithGoogle}
      </Button>
    </div>
  )
}
