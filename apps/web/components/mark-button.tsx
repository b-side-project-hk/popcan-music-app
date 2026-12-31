"use client"

import { useRef, useState, type ReactElement, type SVGProps } from "react"
import { useRouter } from "next/navigation"

import type { MarkKind } from "@workspace/shared/db/marks"
import type { MarkTarget } from "@workspace/shared/schemas/marks"
import { BurstToggleButton } from "@/components/burst-toggle-button"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import { saveLatest } from "@/lib/save-latest"

function sendMark(kind: MarkKind, target: MarkTarget, on: boolean) {
  if (on) {
    return fetch(`/api/me/${kind}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(target),
    })
  }
  const query =
    "songId" in target ? `songId=${target.songId}` : `albumId=${target.albumId}`
  return fetch(`/api/me/${kind}?${query}`, { method: "DELETE" })
}

// A like or listened button. Without a target, a click is not saved.
function MarkButton({
  kind,
  target,
  initialActive = false,
  ...props
}: {
  kind: MarkKind
  target?: MarkTarget
  initialActive?: boolean
  icon: ReactElement<SVGProps<SVGSVGElement>>
  activeLabel: string
  inactiveLabel: string
  size: "sm" | "default" | "lg"
  fillOnActive?: boolean
}) {
  const router = useRouter()
  const user = useUser()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const text = useText().song
  const [active, setActive] = useState(initialActive)
  const state = useRef({
    saved: initialActive,
    wanted: initialActive,
    saving: false,
  })

  async function save(saveTarget: MarkTarget) {
    let status = 0
    const savedBefore = state.current.saved
    const ok = await saveLatest(state.current, async (on) => {
      const response = await sendMark(kind, saveTarget, on)
      status = response.status
      return response.ok
    })
    // Drops Next.js's page cache, so going back does not show the old state.
    if (state.current.saved !== savedBefore) router.refresh()
    if (ok) return
    setActive(state.current.saved)
    // The session can end while the page is open.
    if (status === 401) openSignInPopup()
    else showToast(text.saveFailed)
  }

  function handleToggle() {
    if (!user) {
      openSignInPopup()
      return false
    }
    state.current.wanted = !state.current.wanted
    setActive(state.current.wanted)
    if (target) void save(target)
    return true
  }

  return (
    <BurstToggleButton
      {...props}
      active={active}
      onToggle={handleToggle}
      showTooltip
      variant="ghost"
      className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
    />
  )
}

export { MarkButton }
