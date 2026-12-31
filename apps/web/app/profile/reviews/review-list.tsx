"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"

import {
  REVIEW_SORTS,
  type MyReviewsQuery,
} from "@workspace/shared/schemas/reviews"
import type { UserReviewsResponse } from "@workspace/shared/types"
import { MediaGridMore } from "@/components/media-grid-more"
import { SortByButton } from "@/components/sort-by-button"
import { useText } from "@/components/text-provider"

import { ListedReview } from "./listed-review"

type Sort = MyReviewsQuery["sort"]

// The "Written" or "Liked" tab.
function ReviewList({
  type,
  first,
}: {
  type: MyReviewsQuery["type"]
  // The first page by popularity, read on the server.
  first: UserReviewsResponse
}) {
  const text = useText()
  const [sort, setSort] = useState<Sort>("popularity")
  const [reviews, setReviews] = useState(first.reviews)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(first.hasMore)
  const [loading, setLoading] = useState(false)
  const [failedPage, setFailedPage] = useState<number | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const shownFirst = useRef(first)

  const sortLabels: Record<Sort, string> = {
    popularity: text.songs.popularity,
    newest: text.songs.newest,
  }

  async function load(nextSort: Sort, nextPage: number, quiet = false) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    if (!quiet) setLoading(true)
    setFailedPage(null)

    const params = new URLSearchParams({
      type,
      sort: nextSort,
      page: String(nextPage),
    })
    try {
      const response = await fetch(`/api/me/reviews?${params}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("Request failed")
      const data: UserReviewsResponse = await response.json()
      if (controller.signal.aborted) return

      // New likes can move a review to the next page, so skip repeats.
      setReviews((current) => {
        if (nextPage === 1) return data.reviews
        const shown = new Set(current.map((review) => review.id))
        return [...current, ...data.reviews.filter((r) => !shown.has(r.id))]
      })
      setPage(nextPage)
      setHasMore(data.hasMore)
      setLoading(false)
    } catch {
      if (controller.signal.aborted) return
      setFailedPage(nextPage)
      setLoading(false)
    }
  }

  // Starts again from page 1.
  function reload(nextSort: Sort) {
    setSort(nextSort)
    setReviews([])
    setHasMore(false)
    load(nextSort, 1)
  }

  // Publishing a review refreshes the page, which sends a new first page.
  // The old list stays on screen meanwhile, so no loading icon is shown.
  const refresh = useEffectEvent(() => {
    // Scrolling must not load more now, as that cancels this request.
    setHasMore(false)
    load(sort, 1, true)
  })
  useEffect(() => {
    if (shownFirst.current === first) return
    shownFirst.current = first
    refresh()
  }, [first])

  return (
    <>
      <div className="sticky top-[62px] z-30 flex items-center justify-end pt-3 pb-[18px]">
        <SortByButton
          options={REVIEW_SORTS.map((option) => sortLabels[option])}
          onSelect={(label) =>
            reload(REVIEW_SORTS.find((option) => sortLabels[option] === label)!)
          }
        />
      </div>

      <div className="max-w-2xl">
        <ol className="flex flex-col">
          {reviews.map((review, index) => (
            <ListedReview
              key={review.id}
              index={index + 1}
              review={review}
              showWriter={type === "liked"}
            />
          ))}
        </ol>

        {!loading && failedPage === null && reviews.length === 0 ? (
          <p className="text-[14px] text-am-secondary-label">
            {type === "written"
              ? text.myReviews.noWritten
              : text.myReviews.noLiked}
          </p>
        ) : null}

        <MediaGridMore
          hasMore={hasMore}
          loading={loading}
          failed={failedPage !== null}
          onLoadMore={() => load(sort, page + 1)}
          onRetry={() => load(sort, failedPage ?? 1)}
        />
      </div>
    </>
  )
}

export { ReviewList }
