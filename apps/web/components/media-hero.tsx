import { Star } from "lucide-react"

import { AddToListButton } from "@/components/add-to-list-button"
import { Artwork } from "@/components/artwork"
import { FavoriteButton } from "@/components/favorite-button"
import { ListenedButton } from "@/components/listened-button"
import { PlayButton } from "@/components/play-button"
import { ShareButton } from "@/components/share-button"

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

function MediaHero({
  title,
  artist,
  releaseDate,
  imageUrl,
  rating,
  ratingCount,
}: {
  title: string
  artist: string
  releaseDate: string
  imageUrl: string | null
  rating: number | null
  ratingCount: number
}) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
      <Artwork
        imageUrl={imageUrl}
        className="w-full max-w-[230px] rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] text-am-label sm:text-[56px]">
          {title}
        </h1>

        <p className="flex flex-wrap items-center gap-x-2 text-[18px] text-am-secondary-label sm:text-[20px]">
          <span className="font-medium text-am-label">{artist}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(releaseDate)}</span>
        </p>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <Star
              className="size-7 shrink-0 text-am-red"
              fill="currentColor"
              strokeWidth={0}
            />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1">
                <span className="text-[26px] leading-none font-bold text-am-label">
                  {rating === null ? "–" : rating.toFixed(1)}
                </span>
                <span className="text-[14px] font-medium text-am-secondary-label">
                  /5
                </span>
              </div>
              <a
                href="#reviews"
                className="pt-0.5 text-[13px] text-am-secondary-label underline-offset-2 hover:text-am-label hover:underline"
              >
                {ratingCount} Ratings
              </a>
            </div>
          </div>

          <FavoriteButton size="lg" />
          <ListenedButton size="lg" />
        </div>

        <div className="flex items-center gap-3">
          <PlayButton />

          <AddToListButton />

          <ShareButton />
        </div>
      </div>
    </div>
  )
}

export { MediaHero }
