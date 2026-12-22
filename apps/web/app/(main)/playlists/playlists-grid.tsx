"use client"

import { useRef, useState } from "react"

import type { PlaylistsQuery } from "@workspace/shared/schemas/playlists"
import type { ListedPlaylist, PlaylistsResponse } from "@workspace/shared/types"
import { useSignInPopup } from "@/components/feedback-provider"
import { MediaGridMore } from "@/components/media-grid-more"
import { PlaylistCollection } from "@/components/playlist-collection"
import {
  PlaylistViewToggle,
  type ViewMode,
} from "@/components/playlist-view-toggle"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"

import { PlaylistsToolbar } from "./playlists-toolbar"

type Choice = Pick<PlaylistsQuery, "from" | "sort">

function PlaylistsGrid({
  firstPlaylists,
  firstHasMore,
}: {
  firstPlaylists: ListedPlaylist[]
  firstHasMore: boolean
}) {
  const text = useText().playlists
  const user = useUser()
  const openSignInPopup = useSignInPopup()
  const [viewMode, setViewMode] = useState<ViewMode>("card")
  const [choice, setChoice] = useState<Choice>({
    from: "all",
    sort: "popularity",
  })
  const [playlists, setPlaylists] = useState(firstPlaylists)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(firstHasMore)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)

  async function load({ from, sort }: Choice, nextPage: number) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setFailed(false)

    const params = new URLSearchParams({
      from,
      sort,
      page: String(nextPage),
    })
    try {
      const response = await fetch(`/api/playlists?${params}`, {
        signal: controller.signal,
      })
      // The session can end while the page is open.
      if (response.status === 401) openSignInPopup()
      if (!response.ok) throw new Error("Request failed")
      const data: PlaylistsResponse = await response.json()
      if (controller.signal.aborted) return

      setPlaylists((current) => {
        if (nextPage === 1) return data.playlists
        const ids = new Set(current.map((playlist) => playlist.id))
        return [...current, ...data.playlists.filter((p) => !ids.has(p.id))]
      })
      setPage(nextPage)
      setHasMore(data.hasMore)
      setLoading(false)
    } catch {
      if (controller.signal.aborted) return
      setFailed(true)
      setLoading(false)
    }
  }

  function changeChoice(next: Choice) {
    if (next.from === "following" && !user) {
      openSignInPopup()
      return
    }
    setChoice(next)
    setPlaylists([])
    setHasMore(false)
    void load(next, 1)
  }

  // Keeps the mark when the view changes and the buttons are made again.
  function markSaved(playlistId: string, isSaved: boolean) {
    setPlaylists((current) =>
      current.map((p) => (p.id === playlistId ? { ...p, isSaved } : p))
    )
  }

  return (
    <>
      <div className="flex items-center justify-between pb-3">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
          {text.title}
        </h1>
        <PlaylistViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      <PlaylistsToolbar
        from={choice.from}
        onFromChange={(from) => changeChoice({ ...choice, from })}
        onSortChange={(sort) => changeChoice({ ...choice, sort })}
      />

      <PlaylistCollection
        playlists={playlists}
        viewMode={viewMode}
        canEdit={false}
        onSavedChange={markSaved}
      />

      {!loading && !failed && playlists.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">{text.empty}</p>
      ) : null}

      <MediaGridMore
        hasMore={hasMore}
        loading={loading}
        failed={failed}
        onLoadMore={() => void load(choice, page + 1)}
        onRetry={() => void load(choice, playlists.length ? page + 1 : 1)}
      />
    </>
  )
}

export { PlaylistsGrid }
