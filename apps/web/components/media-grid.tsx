"use client"

import { useMemo, useState } from "react"

import type { MockLibraryMedia } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import { SongCard } from "@/components/song-card"
import { SortByButton } from "@/components/sort-by-button"

const SORT_OPTIONS = ["Popularity", "Newest", "Oldest"] as const
type SortOption = (typeof SORT_OPTIONS)[number]
const TYPE_FILTERS = ["All", "Songs", "Albums"] as const
type TypeFilter = (typeof TYPE_FILTERS)[number]

function matchesTypeFilter(
  mediaType: MockLibraryMedia["mediaType"],
  filter: TypeFilter
) {
  if (filter === "Songs") return mediaType === "Song"
  if (filter === "Albums") return mediaType === "Album"
  return true
}

function MediaGrid({
  title,
  media,
}: {
  title: string
  media: MockLibraryMedia[]
}) {
  const [sortBy, setSortBy] = useState<SortOption>("Popularity")
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All")

  const sortedMedia = useMemo(() => {
    const filtered = media.filter((item) =>
      matchesTypeFilter(item.mediaType, typeFilter)
    )

    if (sortBy === "Popularity") {
      return [...filtered].sort((a, b) => b.plays - a.plays)
    }
    if (sortBy === "Oldest") {
      return [...filtered].sort(
        (a, b) =>
          new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime()
      )
    }
    return [...filtered].sort(
      (a, b) =>
        new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
    )
  }, [media, sortBy, typeFilter])

  return (
    <>
      <h1 className="pb-3 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {title}
      </h1>

      <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
        <FilterDropdown
          value={typeFilter}
          options={TYPE_FILTERS}
          onChange={(option) => setTypeFilter(option as TypeFilter)}
          ariaLabel={`Filter ${title.toLowerCase()} by type`}
        />
        <SortByButton
          options={SORT_OPTIONS}
          onSelect={(option) => setSortBy(option as SortOption)}
        />
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-6">
        {sortedMedia.map((item) => (
          <SongCard key={item.title} {...item} />
        ))}
      </div>
    </>
  )
}

export { MediaGrid }
