"use client"

import { useMemo, useState } from "react"

import type { LikedReview, ProfileReview } from "@workspace/shared/types"
import { SortByButton } from "@/components/sort-by-button"
import { TabBar } from "@/components/tab-bar"

import { ReviewRow } from "./review-row"

const TABS = ["Written", "Liked", "Draft"] as const
type Tab = (typeof TABS)[number]

const SORT_OPTIONS = ["Popularity", "Newest"] as const
type SortOption = (typeof SORT_OPTIONS)[number]

const EMPTY_MESSAGE: Record<Tab, string> = {
  Written: "You haven't written any reviews yet.",
  Liked: "You haven't liked any reviews yet.",
  Draft: "You don't have any draft reviews yet.",
}

function ReviewTabs({
  written,
  liked,
}: {
  written: ProfileReview[]
  liked: LikedReview[]
}) {
  const [activeTab, setActiveTab] = useState<Tab>("Written")
  const [sortBy, setSortBy] = useState<SortOption>("Popularity")
  const reviews =
    activeTab === "Written" ? written : activeTab === "Liked" ? liked : []

  const sortedReviews = useMemo(() => {
    if (sortBy === "Popularity") {
      return [...reviews].sort((a, b) => b.likes - a.likes)
    }
    return reviews
  }, [reviews, sortBy])

  return (
    <>
      <h1 className="pb-4 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        Reviews
      </h1>

      <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      <div className="sticky top-[62px] z-30 flex items-center justify-end pt-3 pb-[18px]">
        <SortByButton
          options={SORT_OPTIONS}
          onSelect={(option) => setSortBy(option as SortOption)}
        />
      </div>

      {sortedReviews.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">
          {EMPTY_MESSAGE[activeTab]}
        </p>
      ) : (
        <ol className="flex flex-col">
          {sortedReviews.map((review, index) => (
            <ReviewRow
              key={`${review.mediaId}-${index}`}
              index={index + 1}
              review={review}
            />
          ))}
        </ol>
      )}
    </>
  )
}

export { ReviewTabs }
