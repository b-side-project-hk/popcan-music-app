"use client"

import { useMemo, useState } from "react"
import { ChevronDown, Heart, ListFilter, Star } from "lucide-react"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import type { Review } from "@workspace/shared/types"

const SORT_OPTIONS = ["Popularity", "Newest"] as const
type SortOption = (typeof SORT_OPTIONS)[number]

function ReviewStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((position) => {
        const fill = Math.max(0, Math.min(1, rating - (position - 1))) * 100

        return (
          <span key={position} className="relative inline-block size-[15px] shrink-0">
            <Star className="absolute inset-0 size-[15px] text-black/15" fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <Star className="size-[15px] text-am-red" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </div>
  )
}

function ReviewCard({ reviewer, initials, gradient, rating, text, moreLink, likes }: Review) {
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
            Review by <span className="font-semibold text-am-label">{reviewer}</span>
          </span>
          <ReviewStars rating={rating} />
        </div>

        <p className="pt-2.5 text-[13.5px] leading-[1.6] text-am-label/80">
          {text}
          {moreLink ? <span className="font-semibold text-am-label"> more</span> : null}
        </p>

        <div className="flex items-center gap-1.5 pt-3 text-[12.5px] text-am-secondary-label">
          <Heart className="size-[13px]" fill={likes > 0 ? "currentColor" : "none"} strokeWidth={2} />
          {likes > 0 ? `${likes} like${likes === 1 ? "" : "s"}` : "No likes yet"}
        </div>
      </div>
    </div>
  )
}

function Reviews({ reviews }: { reviews: Review[] }) {
  const [sortBy, setSortBy] = useState<SortOption>("Popularity")

  const sortedReviews = useMemo(() => {
    if (sortBy === "Popularity") {
      return [...reviews].sort((a, b) => b.likes - a.likes)
    }
    return reviews
  }, [reviews, sortBy])

  return (
    <section aria-labelledby="reviews-heading" className="pt-10">
      <div className="flex items-center justify-between pb-[18px]">
        <h2
          id="reviews-heading"
          className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
        >
          Reviews
        </h2>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 rounded-full px-3 text-[13px] font-semibold text-am-label"
              >
                <ListFilter className="size-3.5" strokeWidth={2.2} />
                Sort by
                <ChevronDown className="size-3.5" strokeWidth={2.2} />
              </Button>
            }
          />
          <DropdownMenuContent>
            {SORT_OPTIONS.map((option) => (
              <DropdownMenuItem key={option} onClick={() => setSortBy(option)}>
                {option}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="rounded-[12px] bg-am-fill px-5">
        {sortedReviews.map((review) => (
          <ReviewCard key={`${review.reviewer}-${review.text.slice(0, 12)}`} {...review} />
        ))}
      </div>
    </section>
  )
}

export { Reviews }
