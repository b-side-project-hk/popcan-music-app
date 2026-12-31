"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"

import type { UserDraft } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Dialog } from "@workspace/ui/components/dialog"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { ReviewStars } from "@/components/review-stars"
import { useText } from "@/components/text-provider"
import type { WriteReviewHandle } from "@/components/write-review-drawer-content"

import { ReviewPanel } from "./review-panel"
import { ReviewRow, ROW_LINK_CLASS } from "./review-row"

// The "Draft" tab, the last saved first.
function DraftList({ drafts }: { drafts: UserDraft[] }) {
  const text = useText()
  const router = useRouter()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  // Stays set after closing, so the panel can slide out.
  const [opened, setOpened] = useState<UserDraft | null>(null)
  const [open, setOpen] = useState(false)
  const [openCount, setOpenCount] = useState(0)
  const [deletedIds, setDeletedIds] = useState<string[]>([])
  const writeReviewRef = useRef<WriteReviewHandle>(null)

  const shown = drafts.filter((draft) => !deletedIds.includes(draft.id))

  function openDraft(draft: UserDraft) {
    setOpened(draft)
    setOpenCount((count) => count + 1)
    setOpen(true)
  }

  async function deleteDraft(id: string) {
    const response = await fetch(`/api/me/drafts/${id}`, {
      method: "DELETE",
    }).catch(() => null)
    // 404 means it is already gone.
    if (response?.ok || response?.status === 404) {
      setDeletedIds((ids) => [...ids, id])
      router.refresh()
    } else if (response?.status === 401) openSignInPopup()
    else showToast(text.song.deleteFailed)
  }

  return (
    <div className="max-w-2xl pt-3">
      {shown.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">
          {text.myReviews.noDrafts}
        </p>
      ) : (
        <ol className="flex flex-col">
          {shown.map((draft, index) => (
            <ReviewRow
              key={draft.id}
              index={index + 1}
              media={draft.media}
              title={
                <button
                  type="button"
                  onClick={() => openDraft(draft)}
                  className={ROW_LINK_CLASS}
                >
                  {draft.media.title}
                </button>
              }
              text={draft.text}
            >
              <div className="flex min-h-8 items-center justify-between gap-3 pt-1.5">
                {draft.rating ? (
                  <ReviewStars rating={draft.rating} />
                ) : (
                  <span />
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={text.myReviews.deleteDraft.replace(
                    "{title}",
                    draft.media.title
                  )}
                  className="relative size-8 rounded-full text-am-secondary-label hover:bg-black/[0.06] hover:text-destructive"
                  onClick={() => deleteDraft(draft.id)}
                >
                  <Trash2 className="size-4" strokeWidth={2} />
                </Button>
              </div>
            </ReviewRow>
          ))}
        </ol>
      )}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) return
          if (writeReviewRef.current) writeReviewRef.current.requestClose()
          else setOpen(false)
        }}
      >
        {opened ? (
          <ReviewPanel
            key={openCount}
            ref={writeReviewRef}
            media={opened.media}
            onClose={() => setOpen(false)}
          />
        ) : null}
      </Dialog>
    </div>
  )
}

export { DraftList }
