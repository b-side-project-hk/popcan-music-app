"use client"

import { useRouter } from "next/navigation"

import {
  SEARCH_FILTERS,
  type SearchFilter,
  type SearchType,
} from "@workspace/shared/schemas/search"
import type { SearchResponse } from "@workspace/shared/types"
import { FilterDropdown } from "@/components/filter-dropdown"
import { useText } from "@/components/text-provider"

import { ResultGroup } from "./result-group"

function SearchView({
  query,
  filter,
  groups,
}: {
  query: string
  filter: SearchFilter
  groups: { type: SearchType; first: SearchResponse }[]
}) {
  const text = useText().search
  const router = useRouter()

  if (!query) {
    return <p className="text-[14px] text-am-secondary-label">{text.hint}</p>
  }

  const shown = groups.filter(({ type, first }) => first[type].length > 0)

  function changeFilter(label: string) {
    const next = SEARCH_FILTERS.find((key) => text.filters[key] === label)!
    const params = new URLSearchParams({ q: query })
    if (next !== "all") params.set("type", next)
    router.push(`/search?${params}`)
  }

  return (
    <>
      <h1 className="pb-3 text-[20px] leading-tight font-bold tracking-[-0.02em] break-words text-am-label">
        {text.resultsFor.replace("{query}", () => query)}
      </h1>
      <div className="w-fit rounded-full bg-am-fill p-1">
        <FilterDropdown
          value={text.filters[filter]}
          options={SEARCH_FILTERS.map((key) => text.filters[key])}
          onChange={changeFilter}
          ariaLabel={text.filterLabel}
        />
      </div>

      {shown.length === 0 ? (
        <p className="pt-4 text-[14px] wrap-anywhere text-am-secondary-label">
          {text.noResults.replace("{query}", () => query)}
        </p>
      ) : null}

      {shown.map(({ type, first }) => (
        // A new search starts the group again.
        <ResultGroup
          key={`${type} ${query}`}
          query={query}
          type={type}
          first={first}
        />
      ))}
    </>
  )
}

export { SearchView }
