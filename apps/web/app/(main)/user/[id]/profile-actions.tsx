"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { UserCheck, UserPlus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { ShareButton } from "@/components/share-button"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import { saveLatest } from "@/lib/save-latest"

// The follower numbers, "Follow" and "Share". `counts` is null when private.
function ProfileActions({
  userId,
  isOwnProfile,
  isFollowing,
  counts,
}: {
  userId: string
  isOwnProfile: boolean
  isFollowing: boolean
  counts: { followerCount: number; followingCount: number } | null
}) {
  const router = useRouter()
  const user = useUser()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const text = useText()
  const [following, setFollowing] = useState(isFollowing)
  const state = useRef({
    saved: isFollowing,
    wanted: isFollowing,
    saving: false,
  })
  const Icon = following ? UserCheck : UserPlus
  // Counts the click before the server has sent the new number.
  const followers = counts
    ? counts.followerCount + Number(following) - Number(isFollowing)
    : 0

  async function save() {
    let status = 0
    const savedBefore = state.current.saved
    const ok = await saveLatest(state.current, async (on) => {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: on ? "POST" : "DELETE",
      })
      status = response.status
      return response.ok
    })
    // Following can change what the visitor may see.
    if (state.current.saved !== savedBefore) router.refresh()
    if (ok) return
    setFollowing(state.current.saved)
    if (status === 401) openSignInPopup()
    else if (status === 403) showToast(text.profile.followBlocked)
    else showToast(text.song.saveFailed)
  }

  function toggle() {
    if (!user) {
      openSignInPopup()
      return
    }
    state.current.wanted = !state.current.wanted
    setFollowing(state.current.wanted)
    void save()
  }

  return (
    <div className="flex flex-col gap-5">
      {counts ? (
        <p className="flex gap-4 text-[14px] text-am-secondary-label">
          <span>
            {followers === 1
              ? text.profile.oneFollower
              : text.profile.followers.replace("{count}", String(followers))}
          </span>
          <span>
            {text.profile.followingCount.replace(
              "{count}",
              String(counts.followingCount)
            )}
          </span>
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        {isOwnProfile ? null : (
          <Button
            type="button"
            onClick={toggle}
            className="h-12 w-fit gap-2 rounded-full bg-am-fill px-7 text-[16px] font-semibold text-am-cyan hover:bg-am-fill/70"
          >
            <Icon className="size-[18px]" strokeWidth={2.2} />
            {following ? text.profile.following : text.profile.follow}
          </Button>
        )}
        <ShareButton />
      </div>
    </div>
  )
}

export { ProfileActions }
