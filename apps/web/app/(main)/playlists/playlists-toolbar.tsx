"use client"

import type { PlaylistsQuery } from "@workspace/shared/schemas/playlists"
import { FilterDropdown } from "@/components/filter-dropdown"
import { SortByButton } from "@/components/sort-by-button"
import { useText } from "@/components/text-provider"

type From = PlaylistsQuery["from"]
type Sort = PlaylistsQuery["sort"]

const SORTS: Sort[] = ["popularity", "newest", "oldest"]

function PlaylistsToolbar({
  from,
  onFromChange,
  onSortChange,
}: {
  from: From
  onFromChange: (from: From) => void
  onSortChange: (sort: Sort) => void
}) {
  const text = useText()
  const fromLabels: Record<From, string> = {
    all: text.playlists.allMembers,
    following: text.playlists.following,
  }

  return (
    <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
      <FilterDropdown
        value={fromLabels[from]}
        options={[fromLabels.all, fromLabels.following]}
        onChange={(label) =>
          onFromChange(label === fromLabels.following ? "following" : "all")
        }
        ariaLabel={text.playlists.filterByMember}
      />
      <SortByButton
        options={SORTS.map((sort) => text.songs[sort])}
        onSelect={(label) => {
          const sort = SORTS.find((option) => text.songs[option] === label)
          if (sort) onSortChange(sort)
        }}
      />
    </div>
  )
}

export { PlaylistsToolbar }
