"use client"

import { useEffect, useMemo, useState } from "react"
import { Heart, Star } from "lucide-react"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Dialog } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import type { MockSong, Review } from "@workspace/shared/types"
import { SortByButton } from "@/components/sort-by-button"
import { StarRatingInput } from "@/components/star-rating-input"
import { WriteReviewDrawerContent } from "@/components/write-review-drawer-content"

const SORT_OPTIONS = ["Popularity", "Newest"] as const
type SortOption = (typeof SORT_OPTIONS)[number]

const LIKE_PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300]

function ReviewLikeButton({ likes: initialLikes }: { likes: number }) {
  const [liked, setLiked] = useState(false)
  const [burstId, setBurstId] = useState(0)

  useEffect(() => {
    if (burstId === 0) return
    const timeout = setTimeout(() => setBurstId(0), 600)
    return () => clearTimeout(timeout)
  }, [burstId])

  function handleClick() {
    setLiked((prev) => {
      const next = !prev
      if (next) setBurstId((id) => id + 1)
      return next
    })
  }

  const likes = initialLikes + (liked ? 1 : 0)

  return (
    <button
      type="button"
      aria-label={liked ? "Unlike review" : "Like review"}
      aria-pressed={liked}
      onClick={handleClick}
      className={cn(
        "flex w-12 shrink-0 items-center gap-1.5 text-[13px] text-am-secondary-label transition-colors hover:text-am-red",
        liked && "text-am-red"
      )}
    >
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <Heart
          key={burstId}
          className={cn("size-4", burstId > 0 && "animate-heart-pop")}
          fill={liked ? "currentColor" : "none"}
          strokeWidth={2}
        />
        {burstId > 0
          ? LIKE_PARTICLE_ANGLES.map((angle) => {
              const radians = (angle * Math.PI) / 180
              const tx = Math.cos(radians) * 16
              const ty = Math.sin(radians) * 16
              return (
                <Heart
                  key={`${burstId}-${angle}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 size-2.5 animate-heart-particle text-am-red"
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
      {likes > 0 ? <span className="tabular-nums">{likes}</span> : null}
    </button>
  )
}

function ReviewStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((position) => {
        const fill = Math.max(0, Math.min(1, rating - (position - 1))) * 100

        return (
          <span
            key={position}
            className="relative inline-block size-[15px] shrink-0"
          >
            <Star
              className="absolute inset-0 size-[15px] text-black/15"
              fill="currentColor"
              strokeWidth={0}
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill}%` }}
            >
              <Star
                className="size-[15px] text-am-red"
                fill="currentColor"
                strokeWidth={0}
              />
            </span>
          </span>
        )
      })}
    </div>
  )
}

function ReviewCard({
  reviewer,
  initials,
  gradient,
  rating,
  text,
  moreLink,
  likes,
}: Review) {
  return (
    <div className="flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <Avatar className="size-9 shrink-0">
        <AvatarFallback
          className="text-[12px] font-semibold text-white/90"
          style={{ backgroundImage: gradient }}
        >
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.5px] text-am-secondary-label">
            Review by{" "}
            <span className="font-semibold text-am-label">{reviewer}</span>
          </span>
          <ReviewStars rating={rating} />
        </div>

        <p className="pt-2.5 text-[13.5px] leading-[1.6] text-am-label/80">
          {text}
          {moreLink ? (
            <span className="font-semibold text-am-label"> more</span>
          ) : null}
        </p>

        <div className="pt-3">
          <ReviewLikeButton likes={likes} />
        </div>
      </div>
    </div>
  )
}

function Reviews({ reviews, media }: { reviews: Review[]; media: MockSong }) {
  const [sortBy, setSortBy] = useState<SortOption>("Popularity")
  const [yourRating, setYourRating] = useState(0)
  const [isRatingDrawerOpen, setIsRatingDrawerOpen] = useState(false)
  const [ratingDrawerKey, setRatingDrawerKey] = useState(0)

  const sortedReviews = useMemo(() => {
    if (sortBy === "Popularity") {
      return [...reviews].sort((a, b) => b.likes - a.likes)
    }
    return reviews
  }, [reviews, sortBy])

  function handleRate(value: number) {
    setYourRating(value)
    setRatingDrawerKey((key) => key + 1)
    setIsRatingDrawerOpen(true)
  }

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-20 pt-10"
    >
      <div className="flex items-center justify-between pb-[18px]">
        <h2
          id="reviews-heading"
          className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
        >
          Reviews
        </h2>

        <SortByButton
          options={SORT_OPTIONS}
          onSelect={(option) => setSortBy(option as SortOption)}
        />
      </div>

      <div className="mb-3 flex items-center justify-between rounded-[12px] bg-am-fill px-5 py-3.5">
        <span className="text-[15px] font-semibold text-am-label">
          Your rating
        </span>
        <StarRatingInput rating={yourRating} onChange={handleRate} />
      </div>

      <Dialog open={isRatingDrawerOpen} onOpenChange={setIsRatingDrawerOpen}>
        <WriteReviewDrawerContent
          key={ratingDrawerKey}
          song={media}
          initialRating={yourRating}
        />
      </Dialog>

      <div className="rounded-[12px] bg-am-fill px-5">
        {sortedReviews.map((review) => (
          <ReviewCard
            key={`${review.reviewer}-${review.text.slice(0, 12)}`}
            {...review}
          />
        ))}
      </div>
    </section>
  )
}

export { ReviewLikeButton, Reviews, ReviewStars }
