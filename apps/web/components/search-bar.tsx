"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Search, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  SEARCH_FILTERS,
  type SearchFilter,
} from "@workspace/shared/schemas/search"
import type { SearchResponse } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import { RecentSearches } from "@/components/recent-searches"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"

import { SearchResults } from "./search-results"

const SEARCH_DELAY_MS = 250

function SearchBar() {
  const text = useText().search
  const user = useUser()
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<SearchFilter>("all")
  const [isOpen, setIsOpen] = useState(false)
  const [results, setResults] = useState<{
    term: string
    data: SearchResponse
  } | null>(null)
  const [failed, setFailed] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const term = query.trim()

  useEffect(() => {
    if (!term) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ q: term })
      if (filter !== "all") params.set("types", filter)
      try {
        const response = await fetch(`/api/search?${params}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("Search failed")
        setResults({
          term,
          data: (await response.json()) as SearchResponse,
        })
        setFailed(false)
      } catch {
        if (controller.signal.aborted) return
        setResults(null)
        setFailed(true)
      }
    }, SEARCH_DELAY_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [term, filter])

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement
      if (containerRef.current?.contains(target)) return
      if (target.closest('[data-slot="dropdown-menu-content"]')) return
      setIsOpen(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [isOpen])

  function handleQueryChange(value: string) {
    setQuery(value)
    setIsOpen(true)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    // Enter also picks a word while typing Chinese.
    if (event.key !== "Enter" || event.nativeEvent.isComposing || !term) return
    const params = new URLSearchParams({ q: term })
    if (filter !== "all") params.set("type", filter)
    setIsOpen(false)
    router.push(`/search?${params}`)
  }

  function handleClear() {
    setQuery("")
    setResults(null)
    setIsOpen(false)
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[520px]"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen || event.defaultPrevented) return
        searchRef.current?.focus()
        setIsOpen(false)
      }}
    >
      <div className="flex h-[38px] w-full items-center gap-1 rounded-full border border-black/[0.07] bg-am-fill px-1.5 any-pointer-coarse:h-12">
        <FilterDropdown
          value={text.filters[filter]}
          options={SEARCH_FILTERS.map((key) => text.filters[key])}
          onChange={(label) =>
            setFilter(
              SEARCH_FILTERS.find((key) => text.filters[key] === label)!
            )
          }
          ariaLabel={text.filterLabel}
        />

        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-am-secondary-label"
            strokeWidth={2.2}
          />
          <Input
            ref={searchRef}
            value={query}
            onValueChange={handleQueryChange}
            onFocus={() => setIsOpen(true)}
            onClick={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={text.placeholder}
            aria-label={text.placeholder}
            className="h-[30px] rounded-full border-none bg-transparent pr-8 pl-8 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0 any-pointer-coarse:h-10 any-pointer-coarse:pr-11 any-pointer-coarse:text-base"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={text.clear}
              onClick={handleClear}
              className="absolute top-1/2 right-0.5 size-6 -translate-y-1/2 rounded-full text-am-secondary-label hover:bg-black/5"
            >
              <X className="size-3.5" strokeWidth={2.4} />
            </Button>
          ) : null}
        </div>
      </div>

      {isOpen && term && (results || failed) ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2">
          <SearchResults
            query={results?.term ?? term}
            results={results?.data ?? null}
            onSelect={handleClear}
          />
        </div>
      ) : null}

      {isOpen && !term && user ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2">
          <RecentSearches onSelect={handleClear} />
        </div>
      ) : null}
    </div>
  )
}

export { SearchBar }
