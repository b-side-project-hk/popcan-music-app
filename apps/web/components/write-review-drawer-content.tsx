"use client"

import { useImperativeHandle, useState, type Ref } from "react"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import type { MyDraft, MyReview } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { DrawerShell } from "@/components/drawer-shell"
import { useSignInPopup } from "@/components/feedback-provider"
import {
  publishReview,
  saveDraft,
  toForm,
  type ReviewForm,
} from "@/components/review-requests"
import { ReviewPanelFooter } from "@/components/review-panel-footer"
import { ReviewRatingField } from "@/components/review-rating-field"
import { ReviewTextField } from "@/components/review-text-field"
import { ReviewVisibilityField } from "@/components/review-visibility-field"
import { useText } from "@/components/text-provider"

// The parent's Dialog calls this on Escape, the backdrop and the close button.
type WriteReviewHandle = { requestClose: () => void }

function WriteReviewDrawerContent({
  ref,
  target,
  media,
  initialRating = 0,
  review = null,
  draft = null,
  onClose,
  onDraftSaved,
  onPublished,
}: {
  ref?: Ref<WriteReviewHandle>
  // Without a target, nothing is saved.
  target?: MarkTarget
  media: { title: string; imageUrl: string | null }
  initialRating?: number
  review?: MyReview | null
  draft?: MyDraft | null
  onClose?: () => void
  onDraftSaved?: (draft: MyDraft) => void
  onPublished?: (review: MyReview) => void
}) {
  const text = useText().writeReview
  const openSignInPopup = useSignInPopup()
  const saved = toForm(draft ?? review)
  const [form, setForm] = useState<ReviewForm>({
    ...saved,
    rating: initialRating || saved.rating,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<"save" | "close" | null>(null)

  const hasText = form.text.trim().length > 0
  const hasNewContent =
    (form.rating > 0 || hasText) &&
    (form.rating !== saved.rating ||
      form.text.trim() !== saved.text ||
      form.visibility !== saved.visibility)

  function change(changes: Partial<ReviewForm>) {
    setForm((current) => ({ ...current, ...changes }))
    setError(null)
  }

  function fail(status: number, kind: "save" | "close") {
    setError(kind)
    // The session can end while the page is open.
    if (status === 401) openSignInPopup()
  }

  // Returns false when saving failed.
  async function save(kind: "save" | "close") {
    if (!target) return true
    setSaving(true)
    setError(null)
    const result = await saveDraft(target, form)
    setSaving(false)
    if ("status" in result) {
      fail(result.status, kind)
      return false
    }
    onDraftSaved?.(result)
    return true
  }

  async function publish() {
    if (!target) return
    setSaving(true)
    setError(null)
    const result = await publishReview(target, form, review?.id, draft?.id)
    setSaving(false)
    if ("status" in result) {
      fail(result.status, "save")
      return
    }
    onPublished?.(result)
    onClose?.()
  }

  // Saves unsaved changes first. After a failed try, closing discards them.
  async function requestClose() {
    if (saving) return
    if (error !== "close" && hasNewContent && !(await save("close"))) return
    onClose?.()
  }

  useImperativeHandle(ref, () => ({ requestClose }))

  return (
    <DrawerShell
      title={media.title}
      leading={
        <Artwork imageUrl={media.imageUrl} className="size-11 rounded-[8px]" />
      }
      footer={
        <ReviewPanelFooter
          error={error}
          canSave={!saving && hasNewContent}
          canPublish={!saving && form.rating > 0 && hasText}
          onSave={() => save("save")}
          onPublish={publish}
        />
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 pb-4">
        <ReviewRatingField
          rating={form.rating}
          onChange={(rating) => change({ rating })}
        />
        <ReviewTextField
          value={form.text}
          onChange={(value) => change({ text: value })}
        />
        <ReviewVisibilityField
          value={form.visibility}
          onChange={(visibility) => change({ visibility })}
        />
      </div>
    </DrawerShell>
  )
}

export { WriteReviewDrawerContent, type WriteReviewHandle }
