"use client"

import { useEffect, useRef, useState } from "react"
import { Disc3 } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { FIRST_YEAR, type SONG_SORTS } from "@workspace/shared/schemas/songs"
import type { SongListItem, SongsResponse } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import { SongCard } from "@/components/song-card"
import { SortByButton } from "@/components/sort-by-button"
import { useText } from "@/components/text-provider"

type Sort = (typeof SONG_SORTS)[number]

const SORTS: Sort[] = ["popularity", "newest", "oldest"]
const SENTINEL_MARGIN = "200px"

function getYears(): string[] {
  const years: string[] = []
  for (let year = new Date().getFullYear(); year >= FIRST_YEAR; year--) {
    years.push(String(year))
  }
  return years
}

function SongsGrid({
  firstSongs,
  firstHasMore,
}: {
  firstSongs: SongListItem[]
  firstHasMore: boolean
}) {
  const text = useText().songs
  const [year, setYear] = useState("")
  const [sort, setSort] = useState<Sort>("popularity")
  const [songs, setSongs] = useState(firstSongs)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(firstHasMore)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const sortLabels: Record<Sort, string> = {
    popularity: text.popularity,
    newest: text.newest,
    oldest: text.oldest,
  }
  const years = getYears()

  async function load(nextYear: string, nextSort: Sort, nextPage: number) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setFailed(false)

    const params = new URLSearchParams({
      year: nextYear,
      sort: nextSort,
      page: String(nextPage),
    })
    try {
      const response = await fetch(`/api/songs?${params}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("Request failed")
      const data: SongsResponse = await response.json()
      if (controller.signal.aborted) return

      setSongs((current) => {
        if (nextPage === 1) return data.songs
        const ids = new Set(current.map((song) => song.id))
        return [...current, ...data.songs.filter((song) => !ids.has(song.id))]
      })
      setPage(nextPage)
      setHasMore(data.hasMore)
      setLoading(false)
    } catch {
      if (controller.signal.aborted) return
      setFailed(true)
      setLoading(false)
    }
  }

  function changeChoice(nextYear: string, nextSort: Sort) {
    setYear(nextYear)
    setSort(nextSort)
    setSongs([])
    setHasMore(false)
    load(nextYear, nextSort, 1)
  }

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore || loading || failed) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) load(year, sort, page + 1)
      },
      { rootMargin: SENTINEL_MARGIN }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  })

  return (
    <>
      <h1 className="pb-3 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {text.title}
      </h1>

      <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
        <FilterDropdown
          value={year || text.allYear}
          options={[text.allYear, ...years]}
          onChange={(option) =>
            changeChoice(option === text.allYear ? "" : option, sort)
          }
          ariaLabel={text.filterByYear}
        />
        <SortByButton
          options={SORTS.map((option) => sortLabels[option])}
          onSelect={(label) =>
            changeChoice(
              year,
              SORTS.find((option) => sortLabels[option] === label) ?? sort
            )
          }
        />
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-6">
        {songs.map((song) => (
          <SongCard key={song.id} {...song} />
        ))}
      </div>

      {!loading && !failed && songs.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">{text.empty}</p>
      ) : null}

      {failed ? (
        <div className="flex flex-col items-center gap-2 py-6">
          <p className="text-[14px] text-am-secondary-label">
            {text.loadFailed}
          </p>
          <Button
            onClick={() => load(year, sort, songs.length === 0 ? 1 : page + 1)}
          >
            {text.retry}
          </Button>
        </div>
      ) : null}

      <div
        ref={sentinelRef}
        role="status"
        aria-live="polite"
        className="flex h-16 items-center justify-center"
      >
        {loading ? (
          <>
            <Disc3
              className="size-8 animate-spin text-[#4a4a4f]"
              strokeWidth={1.25}
              aria-hidden="true"
            />
            <span className="sr-only">{text.loadingMore}</span>
          </>
        ) : null}
      </div>
    </>
  )
}

export { SongsGrid }
