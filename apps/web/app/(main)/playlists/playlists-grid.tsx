"use client"

import { useState } from "react"

import type { Playlist } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import {
  PLAYLIST_SORT_OPTIONS,
  PlaylistCollection,
} from "@/components/playlist-collection"
import {
  PlaylistViewToggle,
  type ViewMode,
} from "@/components/playlist-view-toggle"
import { SortByButton } from "@/components/sort-by-button"

const MEMBER_FILTERS = ["All members", "Following"] as const
type MemberFilter = (typeof MEMBER_FILTERS)[number]

function PlaylistsGrid({ playlists }: { playlists: Playlist[] }) {
  const [memberFilter, setMemberFilter] = useState<MemberFilter>("All members")
  const [viewMode, setViewMode] = useState<ViewMode>("card")

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
          All Playlists
        </h1>
        <PlaylistViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
        <FilterDropdown
          value={memberFilter}
          options={MEMBER_FILTERS}
          onChange={(option) => setMemberFilter(option as MemberFilter)}
          ariaLabel="Filter playlists by member"
        />
        <SortByButton options={PLAYLIST_SORT_OPTIONS} onSelect={() => {}} />
      </div>

      <PlaylistCollection playlists={playlists} viewMode={viewMode} />
    </>
  )
}

export { PlaylistsGrid }
