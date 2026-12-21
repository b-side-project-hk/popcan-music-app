"use client"

import { useState, type ReactNode } from "react"
import { Search } from "lucide-react"

import { Input } from "@workspace/ui/components/input"
import { useText } from "@/components/text-provider"

const SEARCH_DELAY_MS = 250

function PickerSearch({
  query,
  onQueryChange,
}: {
  query: string
  onQueryChange: (query: string) => void
}) {
  const text = useText().search

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-am-secondary-label"
        strokeWidth={2.2}
      />
      <Input
        value={query}
        onValueChange={onQueryChange}
        placeholder={text.placeholder}
        aria-label={text.placeholder}
        className="h-11 rounded-full border-none bg-am-fill pr-4 pl-10 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"
      />
    </div>
  )
}

function PickerList<T>({
  items,
  getKey,
  matchesQuery,
  query: parentQuery,
  onQueryChange,
  renderItem,
  emptyMessage,
  filters,
  searchClassName = "px-8",
  listClassName = "min-h-0 flex-1 overflow-y-auto px-4 pb-4",
}: {
  items: T[]
  getKey: (item: T) => string
  // Without it, every item shows, so the caller must search.
  matchesQuery?: (item: T, query: string) => boolean
  // With these two, the parent keeps the search word.
  query?: string
  onQueryChange?: (query: string) => void
  renderItem: (item: T) => ReactNode
  emptyMessage: string
  filters?: ReactNode
  searchClassName?: string
  listClassName?: string
}) {
  const [ownQuery, setOwnQuery] = useState("")
  const query = parentQuery ?? ownQuery

  const q = query.trim().toLowerCase()
  const filteredItems = items.filter(
    (item) => !q || !matchesQuery || matchesQuery(item, q)
  )

  return (
    <>
      <div className={searchClassName}>
        <PickerSearch
          query={query}
          onQueryChange={onQueryChange ?? setOwnQuery}
        />
      </div>

      {filters}

      <ul className={listClassName}>
        {filteredItems.length === 0 ? (
          <li className="px-3 py-6 text-[14px] text-am-secondary-label">
            {emptyMessage}
          </li>
        ) : (
          filteredItems.map((item) => (
            <li key={getKey(item)}>{renderItem(item)}</li>
          ))
        )}
      </ul>
    </>
  )
}

export { PickerList, PickerSearch, SEARCH_DELAY_MS }
