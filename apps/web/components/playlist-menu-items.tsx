"use client"

import { useEffect, useEffectEvent, useState, type RefObject } from "react"
import { useRouter } from "next/navigation"
import { Check, Plus, Search } from "lucide-react"

import { MAX_PLAYLIST_NAME_LENGTH } from "@workspace/shared/schemas/playlists"
import type { MyPlaylist, MyPlaylistsResponse } from "@workspace/shared/types"
import {
  DropdownMenuCheckboxItem,
  DropdownMenuCheckboxItemIndicator,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { changePlaylistSongs } from "@/lib/playlist-songs"

function PlaylistMenuItems({
  songIds,
  pendingWritesRef,
  onUnauthorized,
  onNew,
}: {
  songIds: number[]
  pendingWritesRef: RefObject<Promise<void>>
  onUnauthorized: () => void
  onNew: (name: string) => void
}) {
  const text = useText()
  const router = useRouter()
  const showToast = useToast()
  const requestSignIn = useEffectEvent(onUnauthorized)
  const [query, setQuery] = useState("")
  const [playlists, setPlaylists] = useState<MyPlaylist[] | null>()
  const [saving, setSaving] = useState(false)
  const url = `/api/me/playlists?type=created&songIds=${songIds.join(",")}`

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      await pendingWritesRef.current
      if (controller.signal.aborted) return
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (controller.signal.aborted) return
        if (response.status === 401) return requestSignIn()
        if (!response.ok) throw new Error("Request failed")
        const data: MyPlaylistsResponse = await response.json()
        if (!controller.signal.aborted) setPlaylists(data.playlists)
      } catch {
        if (!controller.signal.aborted) setPlaylists(null)
      }
    }

    void load()
    return () => controller.abort()
  }, [url, pendingWritesRef])

  function toggle(id: string, checked: boolean) {
    if (saving || !playlists) return
    setSaving(true)
    setPlaylists(
      playlists.map((item) =>
        item.id === id ? { ...item, hasSongs: checked } : item
      )
    )

    const request = changePlaylistSongs(id, songIds, checked)
    pendingWritesRef.current = request.then((response) => {
      if (response?.ok) router.refresh()
      else {
        setPlaylists(playlists)
        if (response?.status === 401) onUnauthorized()
        else showToast(text.playlists.saveFailed)
      }
      setSaving(false)
    })
  }

  const term = query.trim().toLowerCase()
  const filtered = playlists?.filter((playlist) =>
    playlist.name.toLowerCase().includes(term)
  )

  return (
    <>
      <div className="relative p-1 pb-0">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-3.5 -translate-y-1/2 text-muted-foreground"
          strokeWidth={2.2}
        />
        <Input
          value={query}
          onValueChange={setQuery}
          maxLength={MAX_PLAYLIST_NAME_LENGTH}
          onKeyDown={(event) => {
            if (event.key !== "Escape" && event.key !== "Tab")
              event.stopPropagation()
          }}
          placeholder={text.playlists.findPlaylist}
          aria-label={text.playlists.findPlaylist}
          className="h-8 border-0 bg-muted pl-8 text-[13px] shadow-none focus-visible:ring-0"
        />
      </div>
      <DropdownMenuItem
        className="gap-2 py-1.5 font-medium"
        disabled={saving}
        onClick={() => onNew(query.trim())}
      >
        <Plus className="size-4" strokeWidth={2.2} />
        {text.playlists.newPlaylist}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      {filtered?.length ? (
        filtered.map((playlist) => (
          <DropdownMenuCheckboxItem
            key={playlist.id}
            checked={playlist.hasSongs}
            disabled={saving}
            closeOnClick={false}
            onCheckedChange={(checked) => toggle(playlist.id, checked)}
            className="py-1.5"
          >
            <span className="flex size-4 shrink-0 items-center justify-center">
              <DropdownMenuCheckboxItemIndicator>
                <Check className="size-3.5 text-am-cyan" strokeWidth={2.75} />
              </DropdownMenuCheckboxItemIndicator>
            </span>
            {playlist.name}
          </DropdownMenuCheckboxItem>
        ))
      ) : (
        <p
          role={playlists === null ? "alert" : "status"}
          className="px-1.5 py-2 text-sm text-muted-foreground"
        >
          {playlists === null
            ? text.media.loadFailed
            : playlists === undefined
              ? text.media.loading
              : text.playlists.noMatches}
        </p>
      )}
    </>
  )
}

export { PlaylistMenuItems }
