import { notFound } from "next/navigation"

import { getDb } from "@workspace/shared/db/client"
import { getSong } from "@workspace/shared/db/songs"
import { parseSongId } from "@workspace/shared/schemas/songs"
import { MediaHero } from "@/components/media-hero"
import { getSessionUser } from "@/lib/session"
import { Reviews } from "@/components/reviews"

import { Credits } from "./credits"

export default async function SongPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const songId = parseSongId(id)
  const user = await getSessionUser()
  const song = songId === null ? null : await getSong(getDb(), songId, user?.id)

  if (!song) {
    notFound()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <MediaHero
        title={song.title}
        artists={song.artists}
        releaseDate={song.releaseDate}
        imageUrl={song.imageUrl}
        spotifyUrl={song.spotifyUrl}
        appleMusicUrl={song.appleMusicUrl}
        rating={song.rating}
        ratingCount={song.ratingCount}
        target={{ songId: song.id }}
        isLiked={song.isLiked}
        isListened={song.isListened}
      />

      <Credits credits={song.credits} />
      <Reviews reviews={[]} media={song} />
    </main>
  )
}
