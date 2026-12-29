"use client"

import { useEffect, useState } from "react"

import { DrawerShell } from "@/components/drawer-shell"
import { MemberAvatar } from "@/components/member-avatar"
import { PickerSearch, SEARCH_DELAY_MS } from "@/components/picker-list"
import { useText } from "@/components/text-provider"

import { FollowToggle } from "./follow-toggle"
import { MemberList } from "./member-list"

function FollowMemberDrawerContent() {
  const text = useText().community
  const [query, setQuery] = useState("")
  // The search word that was last sent.
  const [term, setTerm] = useState("")

  useEffect(() => {
    const next = query.trim()
    const timer = setTimeout(() => setTerm(next), next ? SEARCH_DELAY_MS : 0)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <DrawerShell title={text.followPanel}>
      <div className="px-8 pb-3">
        <PickerSearch query={query} onQueryChange={setQuery} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <MemberList
          key={term}
          url={`/api/users?q=${encodeURIComponent(term)}`}
          suggested={!term}
          emptyMessage={text.noMembers}
          renderMember={(member, _, { setFollowing }) => (
            // The whole row is the click area, so its button ignores the mouse.
            <div
              className="flex cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors select-none hover:bg-black/[0.045] [&_button]:pointer-events-none"
              onClick={(event) => {
                if ((event.target as Element).closest("button")) return
                event.currentTarget.querySelector("button")?.click()
              }}
            >
              <MemberAvatar
                name={member.name}
                imageUrl={member.imageUrl}
                className="size-12 text-[17px]"
              />
              <p className="min-w-0 flex-1 truncate text-[14px] font-semibold text-am-label">
                {member.name}
              </p>
              <FollowToggle member={member} onSaved={setFollowing} />
            </div>
          )}
        />
      </div>
    </DrawerShell>
  )
}

export { FollowMemberDrawerContent }
