import { getDb } from "@workspace/shared/db/client"
import { searchAll } from "@workspace/shared/db/search"
import {
  SEARCH_FILTERS,
  SEARCH_PAGE_LIMIT,
  SEARCH_TYPES,
  searchQuerySchema,
} from "@workspace/shared/schemas/search"
import { getSessionUser } from "@/lib/session"

import { SearchView } from "./search-view"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { q, type } = await searchParams
  const filter = SEARCH_FILTERS.find((option) => option === type) ?? "all"
  const query = searchQuerySchema.safeParse({ q, limit: SEARCH_PAGE_LIMIT })
  const user = query.success ? await getSessionUser() : null

  // One search per group, so each group knows if it has more.
  const groups = query.success
    ? await Promise.all(
        SEARCH_TYPES.filter(
          (group) => filter === "all" || filter === group
        ).map(async (group) => ({
          type: group,
          first: await searchAll(
            getDb(),
            { ...query.data, types: [group] },
            user?.id
          ),
        }))
      )
    : []

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <SearchView
        query={query.success ? query.data.q : ""}
        filter={filter}
        groups={groups}
      />
    </main>
  )
}
