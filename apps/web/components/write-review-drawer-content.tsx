"use client"

import { useState } from "react"
import { ChevronDown, Expand, Minus, Plus } from "lucide-react"

import type { MockSong } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Textarea } from "@workspace/ui/components/textarea"
import { DrawerShell } from "@/components/drawer-shell"
import { SelectMenu } from "@/components/select-menu"
import { StarRatingInput } from "@/components/star-rating-input"

const REVIEW_MAX_LENGTH = 2000

const VISIBILITY_OPTIONS = ["Public", "Private"] as const
type Visibility = (typeof VISIBILITY_OPTIONS)[number]

const MIN_RATING = 1
const MAX_RATING = 5
const RATING_STEP = 0.5

const FIELD_CLASS =
  "h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function WriteReviewDrawerContent({
  song,
  initialRating = 0,
}: {
  song: MockSong
  initialRating?: number
}) {
  const [rating, setRating] = useState(initialRating)
  const [reviewText, setReviewText] = useState("")
  const [visibility, setVisibility] = useState<Visibility>("Public")
  const [savedDraft, setSavedDraft] = useState<{
    rating: number
    reviewText: string
    visibility: Visibility
  } | null>(null)

  const hasContent = rating > 0 || reviewText.trim().length > 0
  const isDraftUnchanged =
    savedDraft !== null &&
    savedDraft.rating === rating &&
    savedDraft.reviewText === reviewText &&
    savedDraft.visibility === visibility

  return (
    <DrawerShell
      title={song.title}
      leading={
        <div
          className="size-11 shrink-0 rounded-[8px]"
          style={{ backgroundImage: song.gradient }}
          aria-hidden="true"
        />
      }
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!hasContent || isDraftUnchanged}
            onClick={() => setSavedDraft({ rating, reviewText, visibility })}
            className="h-10 rounded-full bg-white px-5 text-[14px] font-semibold text-am-label"
          >
            Save as draft
          </Button>
          <Button
            type="button"
            disabled={!hasContent}
            className="h-10 rounded-full bg-am-red px-6 text-[14px] font-semibold text-white hover:bg-am-red/90"
          >
            Publish
          </Button>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 pb-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            Rate
          </span>
          <div className="flex items-center justify-between">
            <StarRatingInput rating={rating} onChange={setRating} />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Decrease rating"
                disabled={rating <= MIN_RATING}
                onClick={() =>
                  setRating((prev) => Math.max(MIN_RATING, prev - RATING_STEP))
                }
                className="size-8 shrink-0 rounded-full bg-white text-am-label"
              >
                <Minus className="size-4" strokeWidth={2.4} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Increase rating"
                disabled={rating >= MAX_RATING}
                onClick={() =>
                  setRating((prev) =>
                    prev === 0
                      ? MIN_RATING
                      : Math.min(MAX_RATING, prev + RATING_STEP)
                  )
                }
                className="size-8 shrink-0 rounded-full bg-white text-am-label"
              >
                <Plus className="size-4" strokeWidth={2.4} />
              </Button>
            </div>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-medium text-am-label/70">
              Review
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Expand review"
              className="size-8 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
            >
              <Expand className="size-4" strokeWidth={2} />
            </Button>
          </div>
          <Textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            maxLength={REVIEW_MAX_LENGTH}
            placeholder="Share your thoughts"
            aria-label="Review"
            rows={5}
            className={`${FIELD_CLASS} h-auto py-2.5`}
          />
          <span className="self-end text-[12px] text-am-secondary-label">
            {reviewText.length}/{REVIEW_MAX_LENGTH}
          </span>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            Choose Visibility
          </span>
          <SelectMenu
            value={visibility}
            options={VISIBILITY_OPTIONS}
            onChange={(value) => setVisibility(value as Visibility)}
            contentClassName="w-[var(--anchor-width)]"
            trigger={
              <button
                type="button"
                aria-label="Choose Visibility"
                className={`${FIELD_CLASS} flex w-full items-center justify-between`}
              >
                {visibility}
                <ChevronDown
                  className="size-4 shrink-0 text-am-secondary-label"
                  strokeWidth={2.2}
                />
              </button>
            }
          />
        </div>
      </div>
    </DrawerShell>
  )
}

export { WriteReviewDrawerContent }
