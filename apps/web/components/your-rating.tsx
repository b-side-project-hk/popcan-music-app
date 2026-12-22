"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import type { MyDraft, MyReview } from "@workspace/shared/types"
import { Dialog } from "@workspace/ui/components/dialog"
import { DeleteReviewButton } from "@/components/delete-review-button"
import { useSignInPopup } from "@/components/feedback-provider"
import { StarRatingInput } from "@/components/star-rating-input"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import {
  WriteReviewDrawerContent,
  type WriteReviewHandle,
} from "@/components/write-review-drawer-content"

// The stars show the published rating. A click opens the write review panel.
function YourRating({
  target,
  media,
  myReview,
  myDraft,
  onChanged,
}: {
  target: MarkTarget
  media: { title: string; imageUrl: string | null }
  myReview: MyReview | null
  myDraft: MyDraft | null
  // The published review was added, changed or deleted.
  onChanged: () => void
}) {
  const text = useText().song
  const router = useRouter()
  const user = useUser()
  const openSignInPopup = useSignInPopup()
  const [review, setReview] = useState(myReview)
  const [draft, setDraft] = useState(myDraft)
  const [pickedRating, setPickedRating] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerKey, setDrawerKey] = useState(0)
  const drawerRef = useRef<WriteReviewHandle>(null)

  function handleRate(value: number) {
    if (!user) {
      openSignInPopup()
      return
    }
    setPickedRating(value)
    setDrawerKey((key) => key + 1)
    setDrawerOpen(true)
  }

  // Gets the new average rating, and drops Next.js's old page cache.
  function handleDraftSaved(saved: MyDraft) {
    setDraft(saved)
    router.refresh()
  }

  function handlePublished(published: MyReview) {
    setReview(published)
    setDraft(null)
    onChanged()
    router.refresh()
  }

  function handleDeleted() {
    setReview(null)
    onChanged()
    router.refresh()
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-am-fill px-3 py-3.5 sm:px-5">
      <span className="text-[15px] font-semibold text-am-label">
        {text.yourRating}
      </span>
      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
        {review ? (
          <DeleteReviewButton reviewId={review.id} onDeleted={handleDeleted} />
        ) : null}
        <StarRatingInput rating={review?.rating ?? 0} onChange={handleRate} />
      </div>

      <Dialog
        open={drawerOpen}
        onOpenChange={(open) => {
          if (!open) drawerRef.current?.requestClose()
        }}
      >
        <WriteReviewDrawerContent
          key={drawerKey}
          ref={drawerRef}
          target={target}
          media={media}
          initialRating={pickedRating}
          review={review}
          draft={draft}
          onClose={() => setDrawerOpen(false)}
          onDraftSaved={handleDraftSaved}
          onPublished={handlePublished}
        />
      </Dialog>
    </div>
  )
}

export { YourRating }
