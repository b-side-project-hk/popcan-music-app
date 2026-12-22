import Link from "next/link"
import { Heart } from "lucide-react"

import type { UserReview } from "@workspace/shared/types"
import { ReviewStars } from "@/components/review-stars"
import { useText } from "@/components/text-provider"

import { ReviewRow, ROW_LINK_CLASS } from "./review-row"

// A published review in the "Written" or "Liked" tab.
function ListedReview({
  index,
  review,
  showWriter,
}: {
  index: number
  review: UserReview
  showWriter: boolean
}) {
  const text = useText()
  const { media, likeCount } = review
  const likeLabel =
    likeCount === 0
      ? text.myReviews.noLikes
      : likeCount === 1
        ? text.myReviews.oneLike
        : text.myReviews.likes.replace("{count}", String(likeCount))

  return (
    <ReviewRow
      index={index}
      media={media}
      title={
        <Link href={`/${media.type}/${media.id}`} className={ROW_LINK_CLASS}>
          {media.title}
        </Link>
      }
      byline={
        showWriter
          ? text.song.reviewBy.replace("{name}", review.user.name)
          : undefined
      }
      text={review.text}
    >
      <div className="flex items-center gap-3 pt-2.5">
        <ReviewStars rating={review.rating} />
        <div className="flex items-center gap-1.5 text-[12.5px] text-am-secondary-label">
          <Heart
            className="size-[13px]"
            fill={likeCount > 0 ? "currentColor" : "none"}
            strokeWidth={2}
          />
          {likeLabel}
        </div>
      </div>
    </ReviewRow>
  )
}

export { ListedReview }
