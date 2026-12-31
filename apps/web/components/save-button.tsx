"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Bookmark } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { BurstToggleButton } from "@/components/burst-toggle-button"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import { saveLatest } from "@/lib/save-latest"

// Saves or unsaves a playlist. "card" is the small icon, "page" the big button.
function SaveButton({
  playlistId,
  name,
  isSaved,
  variant,
  onChange,
}: {
  playlistId: string
  name: string
  isSaved: boolean
  variant: "card" | "page"
  onChange?: (saved: boolean) => void
}) {
  const router = useRouter()
  const user = useUser()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const text = useText()
  const [saved, setSaved] = useState(isSaved)
  const state = useRef({ saved: isSaved, wanted: isSaved, saving: false })

  function show(next: boolean) {
    setSaved(next)
    onChange?.(next)
  }

  async function save() {
    let status = 0
    const savedBefore = state.current.saved
    const ok = await saveLatest(state.current, async (on) => {
      const response = await fetch(`/api/playlists/${playlistId}/save`, {
        method: on ? "POST" : "DELETE",
      })
      status = response.status
      return response.ok
    })
    // Drops Next.js's page cache, so going back does not show the old state.
    if (state.current.saved !== savedBefore) router.refresh()
    if (ok) return
    show(state.current.saved)
    // The session can end while the page is open.
    if (status === 401) openSignInPopup()
    else showToast(text.song.saveFailed)
  }

  function handleToggle() {
    if (!user) {
      openSignInPopup()
      return false
    }
    state.current.wanted = !state.current.wanted
    show(state.current.wanted)
    void save()
    return true
  }

  if (variant === "card") {
    return (
      <BurstToggleButton
        icon={<Bookmark />}
        activeLabel={text.playlists.unsaveName.replace("{name}", name)}
        inactiveLabel={text.playlists.saveName.replace("{name}", name)}
        active={saved}
        onToggle={handleToggle}
        size="sm"
        variant="outline"
        className="bg-white"
      />
    )
  }

  return (
    <Button
      type="button"
      aria-pressed={saved}
      onClick={handleToggle}
      className="h-12 w-32 gap-2 rounded-full bg-am-gray px-6 text-[16px] font-semibold text-white hover:bg-[color-mix(in_oklch,var(--am-gray),black_10%)]"
    >
      <Bookmark
        className="size-[18px]"
        fill={saved ? "currentColor" : "none"}
        strokeWidth={2.2}
      />
      {saved ? text.playlists.saved : text.playlists.save}
    </Button>
  )
}

export { SaveButton }
