"use client"

import { useState } from "react"
import Link from "next/link"

import type { CommunityMember } from "@workspace/shared/types"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { buttonVariants } from "@workspace/ui/components/button"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { MoreOptionsButton } from "@/components/more-options-button"
import { TabBar } from "@/components/tab-bar"

const TABS = ["Following", "Followers", "Blocked"] as const
type Tab = (typeof TABS)[number]

const EMPTY_MESSAGE: Record<Tab, string> = {
  Following: "You aren't following anyone yet.",
  Followers: "You don't have any followers yet.",
  Blocked: "You haven't blocked anyone yet.",
}

function CommunityTabs({
  following,
  followers,
  blocked,
}: {
  following: CommunityMember[]
  followers: CommunityMember[]
  blocked: CommunityMember[]
}) {
  const [activeTab, setActiveTab] = useState<Tab>("Following")
  const members =
    activeTab === "Following"
      ? following
      : activeTab === "Followers"
        ? followers
        : blocked
  const showMemberActions =
    activeTab === "Following" || activeTab === "Followers"

  return (
    <>
      <h1 className="pb-4 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        Community
      </h1>

      <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {members.length === 0 ? (
        <p className="pt-[18px] text-[14px] text-am-secondary-label">
          {EMPTY_MESSAGE[activeTab]}
        </p>
      ) : (
        <ol className="divide-y divide-black/[0.06] pt-[6px]">
          {members.map((member, index) => (
            <li key={member.name} className="flex items-center gap-3 py-3">
              <span className="w-5 shrink-0 text-[13px] text-am-secondary-label tabular-nums">
                {index + 1}
              </span>
              <Avatar className="size-9 shrink-0">
                <AvatarFallback
                  className="text-[12px] font-semibold text-white/90"
                  style={{ backgroundImage: member.gradient }}
                >
                  {member.initials}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-am-label">
                {member.name}
              </span>

              {showMemberActions ? (
                <div className="flex items-center gap-2">
                  <Link
                    href={`/user/${member.id}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "h-8 rounded-full bg-white px-3 text-[13px] font-semibold text-am-label"
                    )}
                  >
                    Go to Profile
                  </Link>
                  <MoreOptionsButton label={`More options for ${member.name}`}>
                    <DropdownMenuItem>Block user</DropdownMenuItem>
                  </MoreOptionsButton>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

export { CommunityTabs }
