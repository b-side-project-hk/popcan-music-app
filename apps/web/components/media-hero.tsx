"use client"

import Link from "next/link"
import { Star } from "lucide-react"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import { AddToListButton } from "@/components/add-to-list-button"
import { Artwork } from "@/components/artwork"
import { FavoriteButton } from "@/components/favorite-button"
import { ListenedButton } from "@/components/listened-button"
import { PlayButton } from "@/components/play-button"
import { ShareButton } from "@/components/share-button"
import { useText } from "@/components/text-provider"

function formatDate(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

function MediaHero({
  title,
  artists,
  releaseDate,
  imageUrl,
  spotifyUrl,
  appleMusicUrl,
  rating,
  ratingCount,
  target,
  songIds,
  isLiked,
  isListened,
}: {
  title: string
  artists: { id: number; name: string }[]
  releaseDate: string
  imageUrl: string | null
  spotifyUrl: string | null
  appleMusicUrl: string | null
  rating: number | null
  ratingCount: number
  target: MarkTarget
  songIds: number[]
  isLiked: boolean
  isListened: boolean
}) {
  const text = useText().song
  const artistNames = artists.map((artist) => artist.name).join(", ")

  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
      <Artwork
        imageUrl={imageUrl}
        className="w-full max-w-[230px] rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] wrap-anywhere text-am-label sm:text-[56px]">
          {title}
        </h1>

        <p className="flex flex-wrap items-center gap-x-2 text-[18px] text-am-secondary-label sm:text-[20px]">
          <span className="font-medium text-am-label">
            {artists.map((artist, index) => (
              <span key={artist.id}>
                {index > 0 ? ", " : null}
                <Link href={`/artist/${artist.id}`} className="hover:underline">
                  {artist.name}
                </Link>
              </span>
            ))}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(releaseDate, text.dateLocale)}</span>
        </p>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <Star
              className="size-7 shrink-0 text-am-cyan"
              fill="currentColor"
              strokeWidth={0}
            />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1">
                {rating === null ? (
                  <span className="text-[16px] font-semibold text-am-label">
                    {text.noRatings}
                  </span>
                ) : (
                  <>
                    <span className="text-[26px] leading-none font-bold text-am-label">
                      {rating.toFixed(1)}
                    </span>
                    <span className="text-[14px] font-medium text-am-secondary-label">
                      /5
                    </span>
                  </>
                )}
              </div>
              {rating === null ? null : (
                <a
                  href="#reviews"
                  className="pt-0.5 text-[13px] text-am-secondary-label underline-offset-2 hover:text-am-label hover:underline"
                >
                  {text.ratings.replace("{count}", String(ratingCount))}
                </a>
              )}
            </div>
          </div>

          <FavoriteButton target={target} isLiked={isLiked} size="lg" />
          <ListenedButton target={target} isListened={isListened} size="lg" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PlayButton
            title={title}
            artist={artistNames}
            spotifyUrl={spotifyUrl}
            appleMusicUrl={appleMusicUrl}
          />

          <AddToListButton songIds={songIds} />

          <ShareButton />
        </div>
      </div>
    </div>
  )
}

export { MediaHero }
