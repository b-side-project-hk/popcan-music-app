"use client"

import { useEffect, useState, type Ref } from "react"
import { useRouter } from "next/navigation"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import type {
  MyDraft,
  MyReview,
  Song,
  UserReview,
} from "@workspace/shared/types"
import { DrawerShell } from "@/components/drawer-shell"
import { useText } from "@/components/text-provider"
import {
  WriteReviewDrawerContent,
  type WriteReviewHandle,
} from "@/components/write-review-drawer-content"

type Mine = { review: MyReview | null; draft: MyDraft | null }

// The write review panel. It first reads the user's review and draft, so a
// reviewed song opens with that review.
function ReviewPanel({
  ref,
  media,
  onClose,
}: {
  ref: Ref<WriteReviewHandle>
  media: Omit<UserReview["media"], "artist">
  onClose: () => void
}) {
  const text = useText().media
  const router = useRouter()
  // null while loading.
  const [mine, setMine] = useState<Mine | "failed" | null>(null)
  const target: MarkTarget =
    media.type === "song" ? { songId: media.id } : { albumId: media.id }
  const url = `/api/${media.type}s/${media.id}`

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error("Request failed")
        // An album has the same two fields.
        const data: Song = await response.json()
        setMine({ review: data.myReview, draft: data.myDraft })
      } catch {
        if (!controller.signal.aborted) setMine("failed")
      }
    }
    load()
    return () => controller.abort()
  }, [url])

  if (mine === null || mine === "failed") {
    return (
      <DrawerShell title={media.title}>
        <p className="px-8 py-4 text-[14px] text-am-secondary-label">
          {mine === null ? text.loading : text.loadFailed}
        </p>
      </DrawerShell>
    )
  }

  // A refresh sends the tabs their new data.
  return (
    <WriteReviewDrawerContent
      ref={ref}
      target={target}
      media={media}
      review={mine.review}
      draft={mine.draft}
      onClose={onClose}
      onDraftSaved={(draft) => {
        setMine({ ...mine, draft })
        router.refresh()
      }}
      onPublished={() => router.refresh()}
    />
  )
}

export { ReviewPanel }
