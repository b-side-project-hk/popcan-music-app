import { SEARCH_TYPES } from "@workspace/shared/schemas/search"
import type { SearchResponse } from "@workspace/shared/types"
import { SearchRows } from "@/components/search-rows"
import { useText } from "@/components/text-provider"

function ResultSection({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="px-2 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-am-secondary-label uppercase">
        {label}
      </p>
      {children}
    </div>
  )
}

function SearchResults({
  query,
  results,
  onSelect,
}: {
  query: string
  results: SearchResponse | null
  onSelect: () => void
}) {
  const text = useText().search

  if (!results) {
    return (
      <div className="rounded-lg bg-popover p-4 text-center text-[13px] wrap-anywhere text-am-secondary-label shadow-md ring-1 ring-foreground/10">
        {text.failed}
      </div>
    )
  }

  const hasResults = SEARCH_TYPES.some((type) => results[type].length > 0)

  if (!hasResults) {
    return (
      <div className="rounded-lg bg-popover p-4 text-center text-[13px] wrap-anywhere text-am-secondary-label shadow-md ring-1 ring-foreground/10">
        {text.noResults.replace("{query}", query)}
      </div>
    )
  }

  return (
    <div className="max-h-[70dvh] overflow-y-auto overscroll-contain rounded-lg bg-popover p-2 shadow-md ring-1 ring-foreground/10">
      {SEARCH_TYPES.filter((type) => results[type].length > 0).map((type) => (
        <ResultSection key={type} label={text.filters[type]}>
          <SearchRows type={type} results={results} onSelect={onSelect} />
        </ResultSection>
      ))}
    </div>
  )
}

export { SearchResults }
