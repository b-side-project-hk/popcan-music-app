"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { MyReview } from "@workspace/shared/types"
import { Dialog } from "@workspace/ui/components/dialog"
import { DeleteReviewButton } from "@/components/delete-review-button"
import { StarRatingInput } from "@/components/star-rating-input"
import { useText } from "@/components/text-provider"
import { WriteReviewDrawerContent } from "@/components/write-review-drawer-content"

// The stars show the published rating. A click opens the write review panel.
function YourRating({
  review,
  media,
  onDeleted,
}: {
  review: MyReview | null
  media: { title: string; imageUrl: string | null }
  onDeleted: () => void
}) {
  const text = useText().song
  const router = useRouter()
  const [deletedId, setDeletedId] = useState("")
  const [pickedRating, setPickedRating] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerKey, setDrawerKey] = useState(0)
  const shown = review && review.id !== deletedId ? review : null

  function handleRate(value: number) {
    setPickedRating(value)
    setDrawerKey((key) => key + 1)
    setDrawerOpen(true)
  }

  function handleDeleted(id: string) {
    setDeletedId(id)
    onDeleted()
    // Gets the new average rating and number of ratings.
    router.refresh()
  }

  return (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-[12px] bg-am-fill px-5 py-3.5">
      <span className="text-[15px] font-semibold text-am-label">
        {text.yourRating}
      </span>
      <div className="flex flex-wrap items-center justify-end gap-3">
        {shown ? (
          <DeleteReviewButton reviewId={shown.id} onDeleted={handleDeleted} />
        ) : null}
        <StarRatingInput rating={shown?.rating ?? 0} onChange={handleRate} />
      </div>

      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <WriteReviewDrawerContent
          key={drawerKey}
          song={media}
          initialRating={pickedRating}
        />
      </Dialog>
    </div>
  )
}

export { YourRating }
