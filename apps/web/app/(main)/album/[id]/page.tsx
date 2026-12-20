import { notFound } from "next/navigation"

import { getAlbumById, getReviews } from "@workspace/shared/mock-data"
import { MediaHero } from "@/components/media-hero"
import { Reviews } from "@/components/reviews"
import { TrackActions } from "@/components/track-actions"

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const album = getAlbumById(Number(id))

  if (!album) {
    notFound()
  }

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
      />

      <ul className="flex flex-col pt-10">
        {album.tracks.map((track) => (
          <li
            key={track.number}
            className="border-t border-black/[0.08] first:border-t-0"
          >
            <div className="group/row flex items-center gap-4 rounded-[8px] px-3 py-3.5 transition-colors hover:bg-black/[0.045]">
              <span className="w-6 shrink-0 text-[15px] text-am-secondary-label">
                {track.number}
              </span>
              <span className="min-w-0 flex-1 truncate text-[16px] font-medium text-am-label">
                {track.title}
              </span>
              <TrackActions trackTitle={track.title} />
            </div>
          </li>
        ))}
      </ul>

      <Reviews reviews={getReviews("album", album.id)} media={album} />
    </main>
  )
}
