"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { UserPlus } from "lucide-react"

import { BurstToggleButton } from "@/components/burst-toggle-button"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { saveLatest } from "@/lib/save-latest"

import { FOLLOWS_CHANGED_EVENT, type Member } from "./member-list"

function FollowToggle({
  member,
  onSaved,
}: {
  member: Member
  onSaved: (isFollowing: boolean) => void
}) {
  const router = useRouter()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const text = useText()
  const initial = member.isFollowing ?? false
  const [active, setActive] = useState(initial)
  const state = useRef({ saved: initial, wanted: initial, saving: false })

  async function save() {
    let status = 0
    const savedBefore = state.current.saved
    const ok = await saveLatest(state.current, async (on) => {
      const response = await fetch(`/api/users/${member.id}/follow`, {
        method: on ? "POST" : "DELETE",
      })
      status = response.status
      return response.ok
    })
    if (state.current.saved !== savedBefore) {
      onSaved(state.current.saved)
      window.dispatchEvent(new Event(FOLLOWS_CHANGED_EVENT))
      router.refresh()
    }
    if (ok) return
    setActive(state.current.saved)
    if (status === 401) openSignInPopup()
    else showToast(text.song.saveFailed)
  }

  return (
    <BurstToggleButton
      icon={<UserPlus />}
      activeLabel={text.community.unfollowName.replace("{name}", member.name)}
      inactiveLabel={text.community.followName.replace("{name}", member.name)}
      fillOnActive={false}
      size="sm"
      variant="ghost"
      className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
      active={active}
      onToggle={() => {
        state.current.wanted = !state.current.wanted
        setActive(state.current.wanted)
        void save()
        return true
      }}
    />
  )
}

export { FollowToggle }
