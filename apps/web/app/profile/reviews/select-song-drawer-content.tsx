"use client"

import { useState, type Ref } from "react"
import { SquarePen } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"
import type { PickerItem } from "@/components/song-picker-items"
import { useText } from "@/components/text-provider"
import type { WriteReviewHandle } from "@/components/write-review-drawer-content"

import { ReviewPanel } from "./review-panel"

function SelectSongDrawerContent({
  writeReviewRef,
  onClose,
}: {
  writeReviewRef: Ref<WriteReviewHandle>
  onClose: () => void
}) {
  const text = useText().myReviews
  const [selected, setSelected] = useState<PickerItem | null>(null)

  if (selected) {
    return (
      <ReviewPanel ref={writeReviewRef} media={selected} onClose={onClose} />
    )
  }

  return (
    <SongPickerDrawerContent
      title={text.selectPanel}
      action={(item) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={text.writeFor.replace("{title}", item.title)}
          className="size-8 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
          onClick={() => setSelected(item)}
        >
          <SquarePen className="size-4" strokeWidth={2} />
        </Button>
      )}
    />
  )
}

export { SelectSongDrawerContent }
