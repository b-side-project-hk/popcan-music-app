"use client"

import { useState } from "react"
import { Expand, Shrink } from "lucide-react"

import { MAX_REVIEW_LENGTH } from "@workspace/shared/schemas/reviews"
import { Button } from "@workspace/ui/components/button"
import { Textarea } from "@workspace/ui/components/textarea"
import { useText } from "@/components/text-provider"

const SMALL_ROWS = 5
const BIG_ROWS = 16

function ReviewTextField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const text = useText().writeReview
  const [expanded, setExpanded] = useState(false)
  const Icon = expanded ? Shrink : Expand

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[13.5px] font-medium text-am-label/70">
          {text.review}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={expanded ? text.shrink : text.expand}
          onClick={() => setExpanded(!expanded)}
          className="size-8 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
        >
          <Icon className="size-4" strokeWidth={2} />
        </Button>
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={MAX_REVIEW_LENGTH}
        placeholder={text.placeholder}
        aria-label={text.review}
        rows={expanded ? BIG_ROWS : SMALL_ROWS}
        className="shrink-0 rounded-lg border-none bg-am-fill px-3.5 py-2.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"
      />
      <span className="self-end text-[12px] text-am-secondary-label">
        {value.length}/{MAX_REVIEW_LENGTH}
      </span>
    </div>
  )
}

export { ReviewTextField }
