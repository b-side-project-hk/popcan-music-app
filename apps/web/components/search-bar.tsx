"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown, Search, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"

import { SearchResults } from "./search-results"

const SEARCH_FILTERS = ["All", "Songs", "Albums", "Artists", "Playlists"] as const

type SearchFilter = (typeof SEARCH_FILTERS)[number]

function SearchBar() {
  const [query, setQuery] = useState("")
  const [searchFilter, setSearchFilter] = useState<SearchFilter>("All")
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as HTMLElement
      if (containerRef.current?.contains(target)) return
      if (target.closest('[data-slot="dropdown-menu-content"]')) return
      setIsOpen(false)
    }

    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [isOpen])

  function handleQueryChange(value: string) {
    setQuery(value)
    setIsOpen(value.trim().length > 0)
  }

  function handleClear() {
    setQuery("")
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-[520px]">
      <div className="flex h-[38px] w-full items-center gap-1 rounded-full border border-black/[0.07] bg-am-fill pr-1.5 pl-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                aria-label="Filter search results"
                className="h-[28px] shrink-0 gap-1 rounded-full bg-white px-3 text-[13px] font-medium text-am-label shadow-sm hover:bg-white aria-expanded:bg-white"
              >
                {searchFilter}
                <ChevronDown className="size-3.5" strokeWidth={2.4} />
              </Button>
            }
          />
          <DropdownMenuContent align="start" className="w-36">
            {SEARCH_FILTERS.map((filter) => (
              <DropdownMenuItem
                key={filter}
                onClick={() => setSearchFilter(filter)}
                className={cn(
                  "justify-between",
                  searchFilter === filter && "bg-am-red/10 text-am-red data-highlighted:bg-am-red/10 data-highlighted:text-am-red"
                )}
              >
                {filter}
                {searchFilter === filter && <Check className="size-3.5" strokeWidth={2.4} />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-am-secondary-label"
            strokeWidth={2.2}
          />
          <Input
            value={query}
            onValueChange={handleQueryChange}
            onFocus={() => setIsOpen(query.trim().length > 0)}
            placeholder="Search"
            aria-label="Search"
            className="h-[30px] rounded-full border-none bg-transparent pr-8 pl-8 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={handleClear}
              className="absolute top-1/2 right-0.5 size-6 -translate-y-1/2 rounded-full text-am-secondary-label hover:bg-black/5"
            >
              <X className="size-3.5" strokeWidth={2.4} />
            </Button>
          ) : null}
        </div>
      </div>

      {isOpen && query.trim() ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2">
          <SearchResults query={query} filter={searchFilter} onSelect={handleClear} />
        </div>
      ) : null}
    </div>
  )
}

export { SearchBar }
export type { SearchFilter }
