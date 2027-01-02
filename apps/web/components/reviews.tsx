"use client"

import { useRef, useState } from "react"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import {
  REVIEW_SORTS,
  type ReviewPage,
} from "@workspace/shared/schemas/reviews"
import type {
  MyDraft,
  MyReview,
  ReviewsResponse,
} from "@workspace/shared/types"
import { MediaGridMore } from "@/components/media-grid-more"
import { ReviewCard } from "@/components/review-card"
import { SortByButton } from "@/components/sort-by-button"
import { useText } from "@/components/text-provider"
import { YourRating } from "@/components/your-rating"

type Sort = ReviewPage["sort"]

function Reviews({
  target,
  first,
  myReview,
  myDraft,
  media,
}: {
  target: MarkTarget
  // The first page by popularity, read on the server.
  first: ReviewsResponse
  myReview: MyReview | null
  myDraft: MyDraft | null
  media: { title: string; imageUrl: string | null }
}) {
  const text = useText()
  const [sort, setSort] = useState<Sort>("popularity")
  const [reviews, setReviews] = useState(first.reviews)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(first.hasMore)
  const [loading, setLoading] = useState(false)
  const [failedPage, setFailedPage] = useState<number | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const sortLabels: Record<Sort, string> = {
    popularity: text.songs.popularity,
    newest: text.songs.newest,
  }

  async function load(nextSort: Sort, nextPage: number) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setFailedPage(null)

    const params = new URLSearchParams({
      ...("songId" in target
        ? { songId: String(target.songId) }
        : { albumId: String(target.albumId) }),
      sort: nextSort,
      page: String(nextPage),
    })
    try {
      const response = await fetch(`/api/reviews?${params}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("Request failed")
      const data: ReviewsResponse = await response.json()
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

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-[18px] pt-10"
    >
      <div className="flex items-center justify-between pb-[18px]">
        <h2
          id="reviews-heading"
          className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
        >
          {text.song.reviews}
        </h2>

        <SortByButton
          options={REVIEW_SORTS.map((option) => sortLabels[option])}
          onSelect={(label) =>
            reload(REVIEW_SORTS.find((option) => sortLabels[option] === label)!)
          }
        />
      </div>

      <div className="max-w-2xl">
        <YourRating
          target={target}
          media={media}
          myReview={myReview}
          myDraft={myDraft}
          onChanged={() => reload(sort)}
        />

        {reviews.length > 0 ? (
          <div className="rounded-[12px] bg-am-fill px-5">
            {reviews.map((review) => (
              <ReviewCard key={review.id} {...review} />
            ))}
          </div>
        ) : !loading && failedPage === null ? (
          <p className="rounded-[12px] bg-am-fill px-5 py-5 text-[14px] text-am-secondary-label">
            {text.song.noReviews}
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
    </section>
  )
}

export { Reviews }
