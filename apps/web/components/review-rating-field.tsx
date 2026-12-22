import { Minus, Plus } from "lucide-react"

import {
  MAX_RATING,
  MIN_RATING,
  RATING_STEP,
} from "@workspace/shared/schemas/reviews"
import { Button } from "@workspace/ui/components/button"
import { StarRatingInput } from "@/components/star-rating-input"
import { useText } from "@/components/text-provider"

const STEP_CLASS = "size-8 shrink-0 rounded-full bg-white text-am-label"

// A rating of 0 means not rated yet.
function ReviewRatingField({
  rating,
  onChange,
}: {
  rating: number
  onChange: (rating: number) => void
}) {
  const text = useText().writeReview

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13.5px] font-medium text-am-label/70">
        {text.rate}
      </span>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StarRatingInput rating={rating} onChange={onChange} />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={text.decrease}
            disabled={rating <= MIN_RATING}
            onClick={() => onChange(rating - RATING_STEP)}
            className={STEP_CLASS}
          >
            <Minus className="size-4" strokeWidth={2.4} />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={text.increase}
            disabled={rating >= MAX_RATING}
            onClick={() =>
              onChange(rating === 0 ? MIN_RATING : rating + RATING_STEP)
            }
            className={STEP_CLASS}
          >
            <Plus className="size-4" strokeWidth={2.4} />
          </Button>
        </div>
      </div>
    </div>
  )
}

export { ReviewRatingField }
