"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"

// Deletes the user's review after they confirm.
function DeleteReviewButton({
  reviewId,
  onDeleted,
}: {
  reviewId: string
  onDeleted: (reviewId: string) => void
}) {
  const text = useText().song
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const response = await fetch(`/api/reviews/${reviewId}`, {
      method: "DELETE",
    }).catch(() => null)
    setDeleting(false)
    setOpen(false)
    // 404 means it is already gone, e.g. deleted in another tab.
    if (response?.ok || response?.status === 404) onDeleted(reviewId)
    else if (response?.status === 401) openSignInPopup()
    else showToast(text.deleteFailed)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        {text.deleteReview}
      </DialogTrigger>
      <DialogContent className="w-[360px] max-w-[90vw] gap-4 p-6">
        <DialogTitle className="text-lg font-semibold">
          {text.deleteTitle}
        </DialogTitle>
        <p className="text-sm text-am-label/70">{text.deleteBody}</p>
        <div className="flex justify-end gap-2">
          <DialogClose render={<Button variant="ghost" />}>
            {text.cancel}
          </DialogClose>
          <Button disabled={deleting} onClick={handleDelete}>
            {text.deleteReview}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { DeleteReviewButton }
