"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"

import type { MarkKind } from "@workspace/shared/db/marks"
import { MARK_TYPES, type MarkListQuery } from "@workspace/shared/schemas/marks"
import { SONG_SORTS } from "@workspace/shared/schemas/songs"
import type { MarksResponse, MediaItem } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import { MediaGridMore } from "@/components/media-grid-more"
import { SongCard } from "@/components/song-card"
import { SortByButton } from "@/components/sort-by-button"
import { useText } from "@/components/text-provider"

type Type = MarkListQuery["type"]
type Sort = MarkListQuery["sort"]

function MediaGrid({
  kind,
  firstItems,
  firstHasMore,
}: {
  kind: MarkKind
  firstItems: MediaItem[]
  firstHasMore: boolean
}) {
  const text = useText()
  const [type, setType] = useState<Type>("all")
  const [sort, setSort] = useState<Sort>("popularity")
  const [items, setItems] = useState(firstItems)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(firstHasMore)
  const [loading, setLoading] = useState(false)
  const [failedPage, setFailedPage] = useState<number | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const shownFirstItems = useRef(firstItems)

  const likes = kind === "likes"
  const title = likes
    ? text.profileSidebar.likedSongs
    : text.profileSidebar.listenedSongs
  const typeLabels: Record<Type, string> = text.search.filters
  const sortLabels: Record<Sort, string> = {
    popularity: text.songs.popularity,
    newest: text.songs.newest,
    oldest: text.songs.oldest,
  }

  async function load(
    nextType: Type,
    nextSort: Sort,
    nextPage: number,
    quiet = false
  ) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    if (!quiet) setLoading(true)
    setFailedPage(null)

    const params = new URLSearchParams({
      type: nextType,
      sort: nextSort,
      page: String(nextPage),
    })
    try {
      const response = await fetch(`/api/me/${kind}?${params}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("Request failed")
      const data: MarksResponse = await response.json()
      if (controller.signal.aborted) return

      setItems((current) =>
        nextPage === 1 ? data.items : [...current, ...data.items]
      )
      setPage(nextPage)
      setHasMore(data.hasMore)
      setLoading(false)
    } catch {
      if (controller.signal.aborted) return
      setFailedPage(nextPage)
      setLoading(false)
    }
  }

  function changeChoice(nextType: Type, nextSort: Sort) {
    setType(nextType)
    setSort(nextSort)
    setItems([])
    setHasMore(false)
    load(nextType, nextSort, 1)
  }

  // A save in the side panel refreshes the page, which sends new first items.
  // The old items stay on screen meanwhile, so no loading icon is shown.
  const reload = useEffectEvent(() => {
    // Scrolling must not load more now, as that cancels this request.
    setHasMore(false)
    load(type, sort, 1, true)
  })
  useEffect(() => {
    if (shownFirstItems.current === firstItems) return
    shownFirstItems.current = firstItems
    reload()
  }, [firstItems])

  return (
    <>
      <h1 className="pb-3 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {title}
      </h1>

      <div className="sticky top-[62px] z-30 flex items-center justify-between pt-3 pb-[18px]">
        <FilterDropdown
          value={typeLabels[type]}
          options={MARK_TYPES.map((option) => typeLabels[option])}
          onChange={(label) =>
            changeChoice(
              MARK_TYPES.find((option) => typeLabels[option] === label)!,
              sort
            )
          }
          ariaLabel={text.media.filterByType}
        />
        <SortByButton
          options={SONG_SORTS.map((option) => sortLabels[option])}
          onSelect={(label) =>
            changeChoice(
              type,
              SONG_SORTS.find((option) => sortLabels[option] === label)!
            )
          }
        />
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-6">
        {items.map((item) => (
          <SongCard key={`${item.type}-${item.id}`} {...item} />
        ))}
      </div>

      {!loading && failedPage === null && items.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">
          {likes ? text.media.noLikes : text.media.noListens}
        </p>
      ) : null}

      <MediaGridMore
        hasMore={hasMore}
        loading={loading}
        failed={failedPage !== null}
        onLoadMore={() => load(type, sort, page + 1)}
        onRetry={() => load(type, sort, failedPage ?? 1)}
      />
    </>
  )
}

export { MediaGrid }
