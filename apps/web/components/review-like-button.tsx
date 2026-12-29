"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import { saveLatest } from "@/lib/save-latest"

const PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300]
const BURST_MS = 600

// Without a review ID, a click is not saved.
function ReviewLikeButton({
  reviewId,
  likeCount,
  isLiked = false,
}: {
  reviewId?: string
  likeCount: number
  isLiked?: boolean
}) {
  const router = useRouter()
  const user = useUser()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const text = useText().song
  const [liked, setLiked] = useState(isLiked)
  const [burstId, setBurstId] = useState(0)
  const state = useRef({ saved: isLiked, wanted: isLiked, saving: false })

  useEffect(() => {
    if (burstId === 0) return
    const timeout = setTimeout(() => setBurstId(0), BURST_MS)
    return () => clearTimeout(timeout)
  }, [burstId])

  async function save(id: string) {
    let status = 0
    const savedBefore = state.current.saved
    const ok = await saveLatest(state.current, async (on) => {
      const response = await fetch(`/api/reviews/${id}/like`, {
        method: on ? "POST" : "DELETE",
      })
      status = response.status
      return response.ok
    })
    // Drops Next.js's page cache, so going back does not show the old state.
    if (state.current.saved !== savedBefore) router.refresh()
    if (ok) return
    setLiked(state.current.saved)
    // The session can end while the page is open.
    if (status === 401) openSignInPopup()
    else showToast(text.saveFailed)
  }

  function handleClick() {
    if (!user) {
      openSignInPopup()
      return
    }
    const next = !state.current.wanted
    state.current.wanted = next
    setLiked(next)
    if (next) setBurstId((id) => id + 1)
    if (reviewId) void save(reviewId)
  }

  const count = likeCount - Number(isLiked) + Number(liked)
  const bursting = liked && burstId > 0

  return (
    <button
      type="button"
      aria-label={liked ? text.unlikeReview : text.likeReview}
      aria-pressed={liked}
      onClick={handleClick}
      className="flex w-12 shrink-0 items-center gap-1.5 text-[13px] text-am-secondary-label transition-colors hover:text-am-label any-pointer-coarse:min-h-10"
    >
      <span
        className={cn(
          "relative flex size-4 shrink-0 items-center justify-center",
          liked && "text-am-cyan"
        )}
      >
        <Heart
          key={burstId}
          className={cn("size-4", bursting && "animate-heart-pop")}
          fill={liked ? "currentColor" : "none"}
          strokeWidth={2}
        />
        {bursting
          ? PARTICLE_ANGLES.map((angle) => {
              const radians = (angle * Math.PI) / 180
              const tx = Math.cos(radians) * 16
              const ty = Math.sin(radians) * 16
              return (
                <Heart
                  key={`${burstId}-${angle}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 size-2.5 animate-heart-particle"
                  style={
                    {
                      "--tx": `${tx}px`,
                      "--ty": `${ty}px`,
                    } as React.CSSProperties
                  }
                  fill="currentColor"
                  strokeWidth={0}
                />
              )
            })
          : null}
      </span>
      {count > 0 ? <span className="tabular-nums">{count}</span> : null}
    </button>
  )
}

export { ReviewLikeButton }
