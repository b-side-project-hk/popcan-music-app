import { useState } from "react"

import { MIN_PASSWORD_LENGTH } from "@workspace/shared/schemas/limits"
import type { Me } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import {
  getLengthError,
  getPasswordMessage,
  type PasswordError,
} from "@/components/settings-password"
import { SettingsPasswordInput } from "@/components/settings-password-input"
import { useText } from "@/components/text-provider"

function SettingsCreatePassword({ onCreated }: { onCreated: () => void }) {
  const text = useText()
  const [password, setPassword] = useState("")
  const [error, setError] = useState<PasswordError | "failed">()
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const lengthError = getLengthError(password)
    if (lengthError) return setError(lengthError)
    setBusy(true)
    try {
      const response = await fetch("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: password }),
      })
      if (response.ok) return onCreated()
      // A 400 can also mean another tab or device already created one.
      if (response.status === 400) {
        const me: Me = await (await fetch("/api/me")).json()
        if (me.signInMethods.includes("password")) return onCreated()
      }
      setError(response.status === 400 ? "passwordWeak" : "failed")
    } catch {
      setError("failed")
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-3">
      <p className="text-[12.5px] text-am-secondary-label">
        {text.settings.createPasswordHint}{" "}
        {text.signIn.passwordHint.replace("{min}", String(MIN_PASSWORD_LENGTH))}
      </p>
      <div className="self-stretch">
        <SettingsPasswordInput
          label={text.settings.newPassword}
          autoComplete="new-password"
          value={password}
          error={
            error === "failed"
              ? text.signIn.failed
              : getPasswordMessage(text, error)
          }
          onChange={(value) => {
            setPassword(value)
            setError(undefined)
          }}
        />
      </div>
      <Button type="submit" variant="secondary" disabled={busy || !password}>
        {text.signIn.createPassword}
      </Button>
    </form>
  )
}

export { SettingsCreatePassword }
