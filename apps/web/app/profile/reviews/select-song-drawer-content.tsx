"use client"

import { useState } from "react"
import { SquarePen } from "lucide-react"

import type { SongSummary } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"
import { WriteReviewDrawerContent } from "@/components/write-review-drawer-content"

function SelectSongDrawerContent() {
  const [selectedSong, setSelectedSong] = useState<SongSummary | null>(null)

  if (selectedSong) {
    return <WriteReviewDrawerContent media={selectedSong} />
  }

  return (
    <SongPickerDrawerContent
      title="Select a song / album"
      action={(song) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Write a review for ${song.title}`}
          className="size-8 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
          onClick={() => setSelectedSong(song)}
        >
          <SquarePen className="size-4" strokeWidth={2} />
        </Button>
      )}
    />
  )
}

export { SelectSongDrawerContent }
