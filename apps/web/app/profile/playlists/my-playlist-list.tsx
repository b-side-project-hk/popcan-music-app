"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"

import type { MyPlaylistsQuery } from "@workspace/shared/schemas/playlists"
import { SONG_SORTS } from "@workspace/shared/schemas/songs"
import type { MyPlaylist, MyPlaylistsResponse } from "@workspace/shared/types"
import { MediaGridMore } from "@/components/media-grid-more"
import { PlaylistCollection } from "@/components/playlist-collection"
import type { ViewMode } from "@/components/playlist-view-toggle"
import { SortByButton } from "@/components/sort-by-button"
import { useText } from "@/components/text-provider"

type Sort = MyPlaylistsQuery["sort"]

// The "Created" or "Saved" tab.
function MyPlaylistList({
  type,
  first,
  viewMode,
}: {
  type: MyPlaylistsQuery["type"]
  // Sorted by popularity, read on the server.
  first: MyPlaylist[]
  viewMode: ViewMode
}) {
  const text = useText()
  const [sort, setSort] = useState<Sort>("popularity")
  const [playlists, setPlaylists] = useState(first)
  const [unsavedIds, setUnsavedIds] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)
  const shownFirst = useRef(first)

  async function load(nextSort: Sort) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setFailed(false)

    const params = new URLSearchParams({ type, sort: nextSort })
    try {
      const response = await fetch(`/api/me/playlists?${params}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("Request failed")
      const data: MyPlaylistsResponse = await response.json()
      if (controller.signal.aborted) return
      setPlaylists(data.playlists)
      setLoading(false)
    } catch {
      if (controller.signal.aborted) return
      setFailed(true)
      setLoading(false)
    }
  }

  function changeSort(nextSort: Sort) {
    setSort(nextSort)
    setPlaylists([])
    setLoading(true)
    void load(nextSort)
  }

  // Playlist changes refresh the page, which sends a new first list.
  // The old list stays on screen meanwhile, so no loading icon is shown.
  const refresh = useEffectEvent(() => load(sort))
  useEffect(() => {
    if (shownFirst.current === first) return
    shownFirst.current = first
    void refresh()
  }, [first])

  // An unsaved playlist is hidden at once, and comes back if saving fails.
  function markSaved(playlistId: string, isSaved: boolean) {
    setUnsavedIds((ids) =>
      isSaved ? ids.filter((id) => id !== playlistId) : [...ids, playlistId]
    )
  }

  const isSavedTab = type === "saved"
  const shown = playlists
    .filter((playlist) => !unsavedIds.includes(playlist.id))
    .map((playlist) => ({ ...playlist, isSaved: isSavedTab }))

  return (
    <>
      <div className="sticky top-[62px] z-30 flex items-center justify-end pt-3 pb-[18px]">
        <SortByButton
          options={SONG_SORTS.map((option) => text.songs[option])}
          onSelect={(label) =>
            changeSort(
              SONG_SORTS.find((option) => text.songs[option] === label)!
            )
          }
        />
      </div>

      <PlaylistCollection
        playlists={shown}
        viewMode={viewMode}
        showSaveButton={isSavedTab}
        showAddButton={!isSavedTab}
        canEdit={!isSavedTab}
        onSavedChange={markSaved}
      />

      {!loading && !failed && shown.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">
          {isSavedTab ? text.playlists.noSaved : text.playlists.noCreated}
        </p>
      ) : null}

      <MediaGridMore
        hasMore={false}
        loading={loading}
        failed={failed}
        onLoadMore={() => {}}
        onRetry={() => {
          setLoading(true)
          void load(sort)
        }}
      />
    </>
  )
}

export { MyPlaylistList }
