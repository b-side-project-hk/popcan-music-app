"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Disc3 } from "lucide-react"

import type { MockSong } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import { SongCard } from "@/components/song-card"
import { SortByButton } from "@/components/sort-by-button"

const PAGE_SIZE = 12
const LOAD_DELAY_MS = 600
const SORT_OPTIONS = ["Popularity", "Newest", "Oldest"] as const
type SortOption = (typeof SORT_OPTIONS)[number]
const YEAR_FILTERS = [
  "All Year",
  "2020s",
  "2010s",
  "2000s",
  "1990s",
  "1980s",
] as const
type YearFilter = (typeof YEAR_FILTERS)[number]
const CARD_WIDTH = 160
const CARD_GAP = 20

function getDecade(releaseDate?: string) {
  if (!releaseDate) return null
  return `${Math.floor(new Date(releaseDate).getFullYear() / 10) * 10}s`
}

function SongsGrid({ songs }: { songs: MockSong[] }) {
  const [sortBy, setSortBy] = useState<SortOption>("Popularity")
  const [yearFilter, setYearFilter] = useState<YearFilter>("All Year")
  const [visibleCount, setVisibleCount] = useState(
    Math.min(PAGE_SIZE, songs.length)
  )
  const [loading, setLoading] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [gridWidth, setGridWidth] = useState(0)

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const observer = new ResizeObserver(([entry]) => {
      if (entry) setGridWidth(entry.contentRect.width)
    })
    observer.observe(grid)

    return () => observer.disconnect()
  }, [])

  const rowWidth = useMemo(() => {
    if (gridWidth <= 0) return 0
    const columns = Math.max(
      1,
      Math.floor((gridWidth + CARD_GAP) / (CARD_WIDTH + CARD_GAP))
    )
    return columns * CARD_WIDTH + (columns - 1) * CARD_GAP
  }, [gridWidth])

  const sortedSongs = useMemo(() => {
    const filtered =
      yearFilter === "All Year"
        ? songs
        : songs.filter((song) => getDecade(song.releaseDate) === yearFilter)

    if (sortBy === "Popularity") {
      return [...filtered].sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0))
    }
    if (sortBy === "Oldest") {
      return [...filtered].sort(
        (a, b) =>
          new Date(a.releaseDate ?? 0).getTime() -
          new Date(b.releaseDate ?? 0).getTime()
      )
    }
    return [...filtered].sort(
      (a, b) =>
        new Date(b.releaseDate ?? 0).getTime() -
        new Date(a.releaseDate ?? 0).getTime()
    )
  }, [songs, sortBy, yearFilter])

  const hasMore = visibleCount < sortedSongs.length

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore || loading) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setLoading(true)
      },
      { rootMargin: "200px" }
    )
    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [hasMore, loading])

  useEffect(() => {
    if (!loading) return

    const timeout = setTimeout(() => {
      setVisibleCount((count) => Math.min(count + PAGE_SIZE, songs.length))
      setLoading(false)
    }, LOAD_DELAY_MS)

    return () => clearTimeout(timeout)
  }, [loading, songs.length])

  return (
    <>
      <h1 className="pb-3 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        All Songs
      </h1>

      <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
        <FilterDropdown
          value={yearFilter}
          options={YEAR_FILTERS}
          onChange={(option) => setYearFilter(option as YearFilter)}
          ariaLabel="Filter songs by year"
        />
        <SortByButton
          options={SORT_OPTIONS}
          onSelect={(option) => setSortBy(option as SortOption)}
        />
      </div>

      <div ref={gridRef} className="flex flex-wrap gap-x-5 gap-y-6">
        {sortedSongs.slice(0, visibleCount).map((song) => (
          <SongCard key={song.title} {...song} />
        ))}
      </div>

      {hasMore ? (
        <div
          ref={sentinelRef}
          role="status"
          aria-live="polite"
          style={rowWidth ? { width: rowWidth } : undefined}
          className="flex h-16 items-center justify-center"
        >
          {loading ? (
            <>
              <Disc3
                className="size-8 animate-spin text-[#4a4a4f]"
                strokeWidth={1.25}
                aria-hidden="true"
              />
              <span className="sr-only">Loading more songs…</span>
            </>
          ) : null}
        </div>
      ) : null}
    </>
  )
}

export { SongsGrid }
