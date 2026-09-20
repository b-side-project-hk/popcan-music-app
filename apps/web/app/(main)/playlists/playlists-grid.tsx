"use client"

import { useState } from "react"
import { LayoutGrid, List } from "lucide-react"

import type { Playlist } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { FilterDropdown } from "@/components/filter-dropdown"
import { SortByButton } from "@/components/sort-by-button"

import { PlaylistCard } from "./playlist-card"
import { PlaylistListRow } from "./playlist-list-row"

const SORT_OPTIONS = ["Popularity", "Newest", "Oldest"] as const
const MEMBER_FILTERS = ["All members", "My friends"] as const
type MemberFilter = (typeof MEMBER_FILTERS)[number]

const VIEW_MODES = [
  { value: "card", label: "Card view", icon: LayoutGrid },
  { value: "list", label: "List view", icon: List },
] as const
type ViewMode = (typeof VIEW_MODES)[number]["value"]

function PlaylistsGrid({ playlists }: { playlists: Playlist[] }) {
  const [memberFilter, setMemberFilter] = useState<MemberFilter>("All members")
  const [viewMode, setViewMode] = useState<ViewMode>("card")

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">All Playlists</h1>

        <div className="flex items-center gap-1">
          {VIEW_MODES.map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="icon"
              aria-label={label}
              aria-pressed={viewMode === value}
              onClick={() => setViewMode(value)}
              className={cn(
                "rounded-full text-am-secondary-label hover:bg-am-red/10 hover:text-am-red",
                viewMode === value && "bg-am-red/10 text-am-red hover:bg-am-red/10",
              )}
            >
              <Icon className="size-4" strokeWidth={2.2} />
            </Button>
          ))}
        </div>
      </div>

      <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
        <FilterDropdown
          value={memberFilter}
          options={MEMBER_FILTERS}
          onChange={(option) => setMemberFilter(option as MemberFilter)}
          ariaLabel="Filter playlists by member"
        />
        <SortByButton options={SORT_OPTIONS} onSelect={() => {}} />
      </div>

      {viewMode === "card" ? (
        <div className="flex flex-wrap gap-x-5 gap-y-6">
          {playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} {...playlist} />
          ))}
        </div>
      ) : (
        <ul className="flex flex-col">
          {playlists.map((playlist) => (
            <li key={playlist.id} className="border-b border-black/[0.06] last:border-0">
              <PlaylistListRow {...playlist} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export { PlaylistsGrid }
