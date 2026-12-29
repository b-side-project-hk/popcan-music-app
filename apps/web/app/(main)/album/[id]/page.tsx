import Link from "next/link"
import { notFound } from "next/navigation"

import { getDb } from "@workspace/shared/db/client"
import { getReviews } from "@workspace/shared/db/review-list"
import { getAlbum } from "@workspace/shared/db/albums"
import { reviewPageSchema } from "@workspace/shared/schemas/reviews"
import { parseAlbumId } from "@workspace/shared/schemas/albums"
import { MediaHero } from "@/components/media-hero"
import { getSessionUser } from "@/lib/session"
import { Reviews } from "@/components/reviews"
import { RollingTitle } from "@/components/rolling-title"
import { TrackActions } from "@/components/track-actions"

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const albumId = parseAlbumId(id)
  const user = await getSessionUser()
  const album =
    albumId === null ? null : await getAlbum(getDb(), albumId, user?.id)

  if (!album) {
    notFound()
  }

  const reviews = await getReviews(
    getDb(),
    { albumId: album.id },
    reviewPageSchema.parse({}),
    user?.id
  )

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <MediaHero
        title={album.title}
        artists={album.artists}
        releaseDate={album.releaseDate}
        imageUrl={album.imageUrl}
        spotifyUrl={album.spotifyUrl}
        appleMusicUrl={album.appleMusicUrl}
        rating={album.rating}
        ratingCount={album.ratingCount}
        target={{ albumId: album.id }}
        songIds={album.tracks.map((track) => track.id)}
        isLiked={album.isLiked}
        isListened={album.isListened}
      />

      <ul className="flex flex-col pt-10">
        {album.tracks.map((track) => (
          <li
            key={track.id}
            className="border-t border-black/[0.08] first:border-t-0"
          >
            <div className="group/row group/title flex items-center gap-4 rounded-[8px] px-3 py-3.5 transition-colors hover:bg-black/[0.045]">
              <span className="w-6 shrink-0 text-[15px] text-am-secondary-label">
                {track.number}
              </span>
              <Link
                href={`/song/${track.id}`}
                className="min-w-0 flex-1 text-[16px] font-medium text-am-label hover:underline"
              >
                <RollingTitle>{track.title}</RollingTitle>
              </Link>
              <TrackActions
                trackTitle={track.title}
                songId={track.id}
                isLiked={track.isLiked}
              />
            </div>
          </li>
        ))}
      </ul>

      <Reviews
        key={album.id}
        target={{ albumId: album.id }}
        first={reviews}
        myReview={album.myReview}
        myDraft={album.myDraft}
        media={{ title: album.title, imageUrl: album.imageUrl }}
      />
    </main>
  )
}
