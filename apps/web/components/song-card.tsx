import Link from "next/link"

import type { SongSummary } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { ReviewStars } from "@/components/review-stars"
import { RollingTitle } from "@/components/rolling-title"

function SongCard({
  id,
  title,
  artist,
  imageUrl,
  rating,
  type = "song",
}: SongSummary & { rating?: number | null; type?: "song" | "album" }) {
  return (
    <Link
      href={`/${type}/${id}`}
      prefetch={false}
      className="group/title block w-40 shrink-0"
    >
      <Artwork imageUrl={imageUrl} className="w-full rounded-2xl shadow-lg" />
      <div className="pt-2.5">
        <RollingTitle className="text-[15px] leading-[19px] font-semibold text-am-label">
          {title}
        </RollingTitle>
        <p className="truncate text-[14px] leading-[18px] text-am-secondary-label">
          {artist}
        </p>
        {rating != null ? (
          <div className="pt-1.5">
            <ReviewStars rating={rating} />
          </div>
        ) : null}
      </div>
    </Link>
  )
}

export { SongCard }
