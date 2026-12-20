"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@workspace/shared/schemas/limits"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useText } from "@/components/text-provider"

export function PasswordForm({ email }: { email: string }) {
  const router = useRouter()
  const text = useText().signIn
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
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
    setBusy(true)
    try {
      const response = await fetch("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: password }),
      })
      if (response.ok) return router.push("/sign-in/terms")
      setError(response.status === 400 ? text.passwordWeak : text.failed)
    } catch {
      setError(text.failed)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <input type="hidden" value={email} autoComplete="username" readOnly />
      <Input
        type="password"
        required
        autoFocus
        aria-label={text.passwordLabel}
        placeholder={text.passwordPlaceholder}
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
      <Button type="submit" disabled={busy} className="h-10 rounded-full">
        {text.createPassword}
      </Button>
    </form>
  )
}
