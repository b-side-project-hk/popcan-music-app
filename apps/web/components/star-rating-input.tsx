"use client"

import { useState } from "react"
import { Star } from "lucide-react"

import { useText } from "@/components/text-provider"

const STAR_POSITIONS = [1, 2, 3, 4, 5] as const

function StarRatingInput({
  rating,
  onChange,
}: {
  rating: number
  onChange: (value: number) => void
}) {
  const text = useText().song
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const displayValue = hoverValue ?? rating

  return (
    <div
      className="flex items-center gap-1"
      role="radiogroup"
      aria-label={text.yourRating}
      onMouseLeave={() => setHoverValue(null)}
    >
      {STAR_POSITIONS.map((position) => {
        const fill =
          Math.max(0, Math.min(1, displayValue - (position - 1))) * 100
        const halfValue = position - 0.5
        const fullValue = position

        return (
          <span
            key={position}
            className="relative inline-block size-7 shrink-0 any-pointer-coarse:size-10"
          >
            <Star
              className="absolute inset-0 size-7 text-black/15 any-pointer-coarse:size-10"
              fill="currentColor"
              strokeWidth={0}
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill}%` }}
            >
              <Star
                className="size-7 text-am-cyan any-pointer-coarse:size-10"
                fill="currentColor"
                strokeWidth={0}
              />
            </span>
            <span className="absolute inset-0 flex">
              {position > 1 ? (
                <button
                  type="button"
                  role="radio"
                  aria-checked={rating === halfValue}
                  aria-label={text.rateStars.replace(
                    "{rating}",
                    String(halfValue)
                  )}
                  className="h-full w-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-ring any-pointer-coarse:hidden"
                  onMouseEnter={() => setHoverValue(halfValue)}
                  onClick={() => onChange(halfValue)}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="w-1/2 any-pointer-coarse:hidden"
                />
              )}
              <button
                type="button"
                role="radio"
                aria-checked={rating === fullValue}
                aria-label={text.rateStars.replace(
                  "{rating}",
                  String(fullValue)
                )}
                className="h-full w-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-ring any-pointer-coarse:w-full"
                onMouseEnter={() => setHoverValue(fullValue)}
                onClick={() => onChange(fullValue)}
              />
            </span>
          </span>
        )
      })}
    </div>
  )
}

export { StarRatingInput }
