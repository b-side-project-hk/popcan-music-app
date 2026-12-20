import { Heart } from "lucide-react"

import type { LikedReview, ProfileReview } from "@workspace/shared/types"
import { ReviewStars } from "@/components/reviews"

function ReviewRow({
  index,
  review,
}: {
  index: number
  review: ProfileReview | LikedReview
}) {
  const isLiked = "reviewer" in review

  return (
    <li className="flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <span className="w-5 shrink-0 pt-0.5 text-[13px] text-am-secondary-label tabular-nums">
        {index}
      </span>

      <div
        className="size-11 shrink-0 rounded-[8px]"
        style={{ backgroundImage: review.gradient }}
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="truncate text-[13.5px] font-semibold text-am-label">
            {review.mediaTitle}
          </span>
          <span className="truncate text-[13px] text-am-secondary-label">
            {review.mediaArtist}
          </span>
        </div>

        {isLiked ? (
          <p className="pt-0.5 text-[13px] text-am-secondary-label">
            Review by{" "}
            <span className="font-semibold text-am-label">
              {review.reviewer}
            </span>
          </p>
        ) : null}

        <p className="pt-1.5 text-[13.5px] leading-[1.6] text-am-label/80">
          {review.text}
        </p>

        <div className="flex items-center gap-3 pt-2.5">
          <ReviewStars rating={review.rating} />
          <div className="flex items-center gap-1.5 text-[12.5px] text-am-secondary-label">
            <Heart
              className="size-[13px]"
              fill={review.likes > 0 ? "currentColor" : "none"}
              strokeWidth={2}
            />
            {review.likes > 0
              ? `${review.likes} like${review.likes === 1 ? "" : "s"}`
              : "No likes yet"}
          </div>
        </div>
      </div>
    </li>
  )
}

export { ReviewRow }
