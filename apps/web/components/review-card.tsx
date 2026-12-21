"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

import type { Review } from "@workspace/shared/types"
import { cn } from "@workspace/ui/lib/utils"
import { MemberAvatar } from "@/components/member-avatar"
import { ReviewLikeButton } from "@/components/review-like-button"
import { ReviewStars } from "@/components/review-stars"
import { useText } from "@/components/text-provider"

// The text is cut after 3 lines. "more" shows only when something is hidden.
function ReviewText({ children }: { children: string }) {
  const text = useText().song
  const ref = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [cutOff, setCutOff] = useState(false)

  useEffect(() => {
    const paragraph = ref.current
    if (!paragraph || expanded) return
    // Also runs again when the width changes.
    const observer = new ResizeObserver(() =>
      setCutOff(paragraph.scrollHeight > paragraph.clientHeight)
    )
    observer.observe(paragraph)
    return () => observer.disconnect()
  }, [expanded])

  return (
    <div className="pt-2.5 text-[13.5px] leading-[1.6]">
      <p
        ref={ref}
        className={cn(
          "break-words whitespace-pre-line text-am-label/80",
          !expanded && "line-clamp-3"
        )}
      >
        {children}
      </p>
      {cutOff && !expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="font-semibold text-am-label hover:underline any-pointer-coarse:min-h-10 any-pointer-coarse:min-w-10"
        >
          {text.more}
        </button>
      ) : null}
    </div>
  )
}

function ReviewCard({
  id,
  user,
  rating,
  text: reviewText,
  likeCount,
  isLiked,
}: Review) {
  const text = useText().song
  const profileHref = `/user/${user.id}`
  const [beforeName, afterName] = text.reviewBy.split("{name}")

  return (
    <article className="flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <Link
        href={profileHref}
        tabIndex={-1}
        aria-hidden="true"
        className="h-fit shrink-0"
      >
        <MemberAvatar
          name={user.name}
          imageUrl={user.imageUrl}
          className="size-9 text-[12px]"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.5px] text-am-secondary-label">
            {beforeName}
            <Link
              href={profileHref}
              className="font-semibold text-am-label hover:underline"
            >
              {user.name}
            </Link>
            {afterName}
          </span>
          <ReviewStars rating={rating} />
        </div>

        <ReviewText>{reviewText}</ReviewText>

        <div className="pt-3">
          <ReviewLikeButton
            reviewId={id}
            likeCount={likeCount}
            isLiked={isLiked}
          />
        </div>
      </div>
    </article>
  )
}

export { ReviewCard }
