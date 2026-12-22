"use client"

import { useEffect, useRef } from "react"
import { Disc3 } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { useText } from "@/components/text-provider"

const SENTINEL_MARGIN = "200px"

// The bottom of the grid: loads more on scroll, and shows loading or failure.
function MediaGridMore({
  hasMore,
  loading,
  failed,
  onLoadMore,
  onRetry,
}: {
  hasMore: boolean
  loading: boolean
  failed: boolean
  onLoadMore: () => void
  onRetry: () => void
}) {
  const text = useText()
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore || loading || failed) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onLoadMore()
      },
      { rootMargin: SENTINEL_MARGIN }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  })

  return (
    <>
      {failed ? (
        <div className="flex flex-col items-center gap-2 py-6">
          <p className="text-[14px] text-am-secondary-label">
            {text.media.loadFailed}
          </p>
          <Button onClick={onRetry}>{text.songs.retry}</Button>
        </div>
      ) : null}

      <div
        ref={sentinelRef}
        role="status"
        aria-live="polite"
        className="flex h-16 items-center justify-center"
      >
        {loading ? (
          <>
            <Disc3
              className="size-8 animate-spin text-am-secondary-label"
              strokeWidth={1.25}
              aria-hidden="true"
            />
            <span className="sr-only">{text.media.loading}</span>
          </>
        ) : null}
      </div>
    </>
  )
}

export { MediaGridMore }
