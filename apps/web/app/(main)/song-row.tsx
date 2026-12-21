"use client"

import type { SongSummary } from "@workspace/shared/types"
import { SongCard } from "@/components/song-card"
import { useText } from "@/components/text-provider"

import { CarouselRow } from "./carousel-row"

function SongRow({
  id,
  title,
  songs,
}: {
  id: string
  title: string
  songs: (SongSummary & { type?: "song" | "album"; rating?: number })[]
}) {
  const text = useText().home

  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2
        id={`${id}-heading`}
        className="pb-[18px] text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
      >
        {title}
      </h2>
      {songs.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">{text.empty}</p>
      ) : (
        <CarouselRow>
          {songs.map((song) => (
            <SongCard key={`${song.type ?? "song"}-${song.id}`} {...song} />
          ))}
        </CarouselRow>
      )}
    </section>
  )
}

export { SongRow }
