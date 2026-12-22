import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { SettingsError } from "@/components/settings-field"
import { useText } from "@/components/text-provider"
import { authClient } from "@/lib/auth-client"

// The link that comes back to this page with this tab open.
function getReturnUrl() {
  const url = new URL(window.location.href)
  url.searchParams.set("settings", "security")
  url.searchParams.delete("error")
  return `${url.pathname}${url.search}`
}

// Better Auth adds ?error= to the return link when Google is refused.
function getReturnedError() {
  if (typeof window === "undefined") return null
  return new URLSearchParams(window.location.search).get("error")
}

function SettingsGoogle({ isOn }: { isOn: boolean }) {
  const text = useText().settings
  const [error, setError] = useState(getReturnedError)
  const [busy, setBusy] = useState(false)

  async function turnOn() {
    setError(null)
    setBusy(true)
    const callbackURL = getReturnUrl()
    try {
      const result = await authClient.linkSocial({
        provider: "google",
        callbackURL,
        errorCallbackURL: callbackURL,
      })
      // On success the browser leaves for Google.
      if (!result.error) return
      setError("failed")
    } catch {
      setError("failed")
    }
    setBusy(false)
  }

  return (
    <section className="flex flex-col items-start gap-3">
      <h3 className="text-[15px] font-semibold text-am-label">{text.google}</h3>
      {isOn ? (
        <p className="text-[14px] text-am-label">{text.googleOn}</p>
      ) : (
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={turnOn}
          >
            {text.turnOnGoogle}
          </Button>
          <SettingsError
            message={
              error === null
                ? undefined
                : error === "email_does_not_match"
                  ? text.googleOtherEmail
                  : text.googleFailed
            }
          />
        </>
      )}
    </section>
  )
}

export { SettingsGoogle }
