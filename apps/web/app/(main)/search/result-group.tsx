"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  SEARCH_PAGE_LIMIT,
  type SearchType,
} from "@workspace/shared/schemas/search"
import type { SearchResponse } from "@workspace/shared/types"
import { SearchRows } from "@/components/search-rows"
import { useText } from "@/components/text-provider"

function ResultGroup({
  query,
  type,
  first,
}: {
  query: string
  type: SearchType
  first: SearchResponse
}) {
  const text = useText()
  const [results, setResults] = useState(first)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  async function loadMore() {
    setLoading(true)
    setFailed(false)
    const params = new URLSearchParams({
      q: query,
      types: type,
      limit: String(SEARCH_PAGE_LIMIT),
      page: String(page + 1),
    })
    try {
      const response = await fetch(`/api/search?${params}`)
      if (!response.ok) throw new Error("Search failed")
      const next = (await response.json()) as SearchResponse
      setResults((current) => addPage(current, next))
      setPage(page + 1)
    } catch {
      setFailed(true)
    }
    setLoading(false)
  }

  return (
    <section className="pt-6">
      <h2 className="pb-2 text-[17px] leading-none font-bold text-am-label">
        {text.search.filters[type]}
      </h2>
      <div className="grid gap-x-5 sm:grid-cols-2 xl:grid-cols-3">
        <SearchRows type={type} results={results} />
      </div>
      {failed ? (
        <p className="pt-2 text-[14px] text-am-secondary-label">
          {text.media.loadFailed}
        </p>
      ) : null}
      {results.hasMore ? (
        <Button
          variant="outline"
          className="mt-3"
          disabled={loading}
          onClick={loadMore}
        >
          {loading ? text.media.loading : text.search.loadMore}
        </Button>
      ) : null}
    </section>
  )
}

// Skips rows already shown, in case the order changed between two pages.
function addPage(
  current: SearchResponse,
  next: SearchResponse
): SearchResponse {
  const add = <Item extends { id: number | string }>(
    old: Item[],
    more: Item[]
  ) => {
    const ids = new Set(old.map((item) => item.id))
    return [...old, ...more.filter((item) => !ids.has(item.id))]
  }
  return {
    songs: add(current.songs, next.songs),
    albums: add(current.albums, next.albums),
    artists: add(current.artists, next.artists),
    playlists: add(current.playlists, next.playlists),
    hasMore: next.hasMore,
  }
}

export { ResultGroup }
