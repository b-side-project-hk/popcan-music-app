import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { SettingsError } from "@/components/settings-field"
import { SettingsPasswordInput } from "@/components/settings-password-input"
import { useText } from "@/components/text-provider"
import { authClient } from "@/lib/auth-client"

type DeleteError =
  | "wrongPassword"
  | "tooManyTries"
  | "signInAgain"
  | "deleteFailed"

function SettingsDeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const { settings: text, signIn } = useText()
  const [confirming, setConfirming] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState<DeleteError>()
  const [busy, setBusy] = useState(false)

  async function deleteAccount(event: React.FormEvent) {
    event.preventDefault()
    setError(undefined)
    setBusy(true)
    try {
      const result = await authClient.deleteUser(
        hasPassword ? { password } : {}
      )
      // A full load, so nothing of the old account stays in the browser.
      if (!result.error) return window.location.assign("/")
      if (result.error.status === 429) setError("tooManyTries")
      else if (result.error.code === "INVALID_PASSWORD") {
        setError("wrongPassword")
      } else if (result.error.code === "SESSION_EXPIRED") {
        setError("signInAgain")
      } else setError("deleteFailed")
    } catch {
      setError("deleteFailed")
    }
    setBusy(false)
  }

  async function signInAgain() {
    await authClient.signOut()
    window.location.assign("/sign-in")
  }

  const message =
    error === "tooManyTries" ? signIn.tooManyTries : error && text[error]

  return (
    <section className="flex flex-col items-start gap-3">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.deleteAccount}
      </h3>
      {!confirming ? (
        <Button
          type="button"
          variant="destructive"
          onClick={() => setConfirming(true)}
        >
          {text.deleteAccount}
        </Button>
      ) : (
        <form onSubmit={deleteAccount} className="flex flex-col gap-3">
          <p className="text-[14px] text-am-label">{text.deleteWarning}</p>
          {hasPassword ? (
            <SettingsPasswordInput
              label={text.deletePassword}
              autoComplete="current-password"
              value={password}
              error={message}
              onChange={(value) => {
                setPassword(value)
                setError(undefined)
              }}
            />
          ) : (
            <SettingsError message={message} />
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setConfirming(false)
                setPassword("")
                setError(undefined)
              }}
            >
              {text.cancel}
            </Button>
            {error === "signInAgain" ? (
              <Button type="button" onClick={signInAgain}>
                {text.signInAgainButton}
              </Button>
            ) : (
              <Button
                type="submit"
                variant="destructive"
                disabled={busy || (hasPassword && !password)}
              >
                {text.deleteConfirm}
              </Button>
            )}
          </div>
        </form>
      )}
    </section>
  )
}

export { SettingsDeleteAccount }
