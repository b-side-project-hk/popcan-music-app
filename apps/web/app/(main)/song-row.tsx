"use client"

import { useState } from "react"

import type { SongSummary } from "@workspace/shared/types"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { SongCard } from "@/components/song-card"
import { useText } from "@/components/text-provider"

import { AllSongsDialogContent } from "./all-songs-dialog-content"
import { CarouselRow } from "./carousel-row"

function SongRow({
  id,
  title,
  songs,
  canShowAll = false,
}: {
  id: string
  title: string
  songs: (SongSummary & { type?: "song" | "album"; rating?: number })[]
  canShowAll?: boolean
}) {
  const text = useText()
  const [overflows, setOverflows] = useState(false)

  const cards = songs.map((song) => (
    <SongCard key={`${song.type ?? "song"}-${song.id}`} {...song} />
  ))

  return (
    <section aria-labelledby={`${id}-heading`}>
      <div className="flex items-center justify-between gap-5 pb-[18px]">
        <h2
          id={`${id}-heading`}
          className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
        >
          {title}
        </h2>
        {canShowAll && overflows ? (
          <Dialog>
            <DialogTrigger
              aria-describedby={`${id}-heading`}
              className="shrink-0 text-[14px] leading-5 text-am-secondary-label transition-colors hover:text-am-label any-pointer-coarse:-my-2.5 any-pointer-coarse:min-h-10 any-pointer-coarse:min-w-10"
            >
              {text.artist.all}
            </DialogTrigger>
            <AllSongsDialogContent title={title}>{cards}</AllSongsDialogContent>
          </Dialog>
        ) : null}
      </div>
      {songs.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">{text.home.empty}</p>
      ) : (
        <CarouselRow onOverflowChange={setOverflows}>{cards}</CarouselRow>
      )}
    </section>
  )
}

export { SongRow }
