import { notFound } from "next/navigation"

import { getSongById } from "@workspace/shared/mock-data"
import { MediaHero } from "@/components/media-hero"
import { Reviews } from "@/components/reviews"

import { Credits } from "./credits"

export default async function SongPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const song = getSongById(id)

  if (!song) {
    notFound()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <MediaHero
        title={song.title}
        artist={song.artist}
        releaseDate={song.releaseDate}
        gradient={song.gradient}
        rating={song.rating}
        ratingCount={song.ratingCount}
      />

      <Credits credits={song.credits} />
      <Reviews reviews={song.reviews} media={song} />
    </main>
  )
}
