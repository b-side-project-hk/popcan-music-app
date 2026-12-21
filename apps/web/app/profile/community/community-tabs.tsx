"use client"

import { useState } from "react"

import {
  COMMUNITY_TYPES,
  type CommunityType,
} from "@workspace/shared/schemas/community"
import type { CommunityResponse } from "@workspace/shared/types"
import { TabBar } from "@/components/tab-bar"
import { useText } from "@/components/text-provider"

import { MemberList } from "./member-list"
import { MemberRow } from "./member-row"

function CommunityTabs({ following }: { following: CommunityResponse }) {
  const text = useText()
  const [activeTab, setActiveTab] = useState<CommunityType>("following")
  // The server's first page is old after a tab change, so tabs load again.
  const [changedTab, setChangedTab] = useState(false)
  const labels = text.community.tabs
  const emptyMessages: Record<CommunityType, string> = {
    following: text.community.noFollowing,
    followers: text.community.noFollowers,
    blocked: text.community.noBlocked,
  }

  return (
    <>
      <h1 className="pb-4 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {text.profileSidebar.community}
      </h1>

      <TabBar
        tabs={COMMUNITY_TYPES.map((type) => labels[type])}
        activeTab={labels[activeTab]}
        onChange={(label) => {
          setActiveTab(COMMUNITY_TYPES.find((type) => labels[type] === label)!)
          setChangedTab(true)
        }}
      />

      <MemberList
        key={activeTab}
        url={`/api/me/community?type=${activeTab}`}
        first={activeTab === "following" && !changedTab ? following : undefined}
        reloadsOnFollow={activeTab === "following"}
        emptyMessage={emptyMessages[activeTab]}
        listClassName="divide-y divide-black/[0.06] pt-[6px]"
        renderMember={(member, index, { remove }) => (
          <MemberRow
            type={activeTab}
            number={index + 1}
            member={member}
            remove={remove}
          />
        )}
      />
    </>
  )
}

export { CommunityTabs }
