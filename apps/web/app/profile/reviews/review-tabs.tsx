"use client"

import { useState } from "react"

import type { UserDraft, UserReviewsResponse } from "@workspace/shared/types"
import { TabBar } from "@/components/tab-bar"
import { useText } from "@/components/text-provider"

import { DraftList } from "./draft-list"
import { ReviewList } from "./review-list"

const TABS = ["written", "liked", "draft"] as const
type Tab = (typeof TABS)[number]

function ReviewTabs({
  written,
  liked,
  drafts,
}: {
  written: UserReviewsResponse
  liked: UserReviewsResponse
  drafts: UserDraft[]
}) {
  const text = useText()
  const [activeTab, setActiveTab] = useState<Tab>("written")
  const labels = text.myReviews.tabs

  return (
    <>
      <h1 className="pb-4 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {text.profileSidebar.reviews}
      </h1>

      <TabBar
        tabs={TABS.map((tab) => labels[tab])}
        activeTab={labels[activeTab]}
        onChange={(label) =>
          setActiveTab(TABS.find((tab) => labels[tab] === label)!)
        }
      />

      {activeTab === "draft" ? (
        <DraftList drafts={drafts} />
      ) : (
        <ReviewList
          key={activeTab}
          type={activeTab}
          first={activeTab === "written" ? written : liked}
        />
      )}
    </>
  )
}

export { ReviewTabs }
