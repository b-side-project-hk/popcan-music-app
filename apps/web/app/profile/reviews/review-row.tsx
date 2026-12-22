import type { ReactNode } from "react"

import type { UserReview } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"

// The title stretches this over the whole row, so a click anywhere opens it.
export const ROW_LINK_CLASS = "text-left after:absolute after:inset-0"

function ReviewRow({
  index,
  media,
  title,
  byline,
  text,
  children,
}: {
  index: number
  media: UserReview["media"]
  // A link or a button with ROW_LINK_CLASS.
  title: ReactNode
  byline?: string
  text: string | null
  children?: ReactNode
}) {
  return (
    <li className="relative flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <span className="w-5 shrink-0 pt-0.5 text-[13px] text-am-secondary-label tabular-nums">
        {index}
      </span>

      <Artwork imageUrl={media.imageUrl} className="size-11 rounded-[8px]" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="min-w-0 truncate text-[13.5px] font-semibold text-am-label">
            {title}
          </span>
          <span className="truncate text-[13px] text-am-secondary-label">
            {media.artist}
          </span>
        </div>

        {byline ? (
          <p className="pt-0.5 text-[13px] text-am-secondary-label">{byline}</p>
        ) : null}

        {text ? (
          <p className="pt-1.5 text-[13.5px] leading-[1.6] break-words whitespace-pre-line text-am-label/80">
            {text}
          </p>
        ) : null}

        {children}
      </div>
    </li>
  )
}

export { ReviewRow }
