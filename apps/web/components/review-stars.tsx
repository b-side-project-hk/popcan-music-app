"use client"

import { Star } from "lucide-react"

import { useText } from "@/components/text-provider"

function ReviewStars({ rating }: { rating: number }) {
  const text = useText().song

  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={text.starsOutOfFive.replace("{rating}", String(rating))}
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
                className="size-[15px] text-am-cyan"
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

export { ReviewStars }
