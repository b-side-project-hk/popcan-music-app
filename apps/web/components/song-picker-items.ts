import { SEARCH_MAX_LIMIT } from "@workspace/shared/schemas/search"
import type {
  SearchResponse,
  SongListItem,
  SongsResponse,
} from "@workspace/shared/types"

export const PICKER_TABS = ["new", "popular"] as const
export type PickerTab = (typeof PICKER_TABS)[number]

export type PickerItem = SongListItem & { type: "song" | "album" }

const TAB_PARAMS: Record<PickerTab, Record<string, string>> = {
  new: { new: "true" },
  popular: { sort: "popularity" },
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error("Request failed")
  return response.json()
}

function toItems(type: PickerItem["type"], rows: SongListItem[]) {
  return rows.map((row) => ({ ...row, type }))
}

// A search word without a filter looks in all songs and albums. Otherwise the
// rows are the "New songs" and "Popular songs" lists, or the chosen one.
export async function loadPickerItems(
  query: string,
  tab: PickerTab | null,
  songsOnly: boolean,
  signal: AbortSignal
): Promise<PickerItem[]> {
  if (query && !tab) {
    const params = new URLSearchParams({
      q: query,
      types: songsOnly ? "songs" : "songs,albums",
      limit: String(SEARCH_MAX_LIMIT),
    })
    const data = await getJson<SearchResponse>(`/api/search?${params}`, signal)
    return [...toItems("song", data.songs), ...toItems("album", data.albums)]
  }

  const lists = await Promise.all(
    (tab ? [tab] : PICKER_TABS).map((name) => {
      const params = new URLSearchParams(TAB_PARAMS[name])
      if (query) params.set("q", query)
      return getJson<SongsResponse>(`/api/songs?${params}`, signal)
    })
  )
  const songsById = new Map(
    lists.flatMap((list) => list.songs).map((song) => [song.id, song])
  )
  return toItems("song", [...songsById.values()])
}
