"use client"

import { useRef, useState, type RefObject } from "react"
import { useRouter } from "next/navigation"

import type { PlaylistDetail } from "@workspace/shared/types"
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { useToast } from "@/components/feedback-provider"
import { PlaylistDescription } from "@/components/playlist-description"
import { PlaylistDrawerSongs } from "@/components/playlist-drawer-songs"
import { PlaylistSettingsForm } from "@/components/playlist-settings-form"
import { useText } from "@/components/text-provider"

function PlaylistDetailsBody({
  playlist,
  canEdit,
  pendingWritesRef,
  onChange,
  onDeleted,
}: {
  playlist: PlaylistDetail
  canEdit: boolean
  pendingWritesRef: RefObject<Promise<void>>
  onChange: (changes: Partial<PlaylistDetail>) => void
  onDeleted: () => void
}) {
  const router = useRouter()
  const text = useText().playlists
  const showToast = useToast()
  const [savingSongs, setSavingSongs] = useState(false)
  const deleted = useRef(false)
  const songs = playlist.songs
  const songsUrl = `/api/playlists/${playlist.id}/songs`

  function saveSongs(next: PlaylistDetail["songs"], removedId?: number) {
    setSavingSongs(true)
    onChange({ songs: next, songCount: next.length })
    pendingWritesRef.current = pendingWritesRef.current.then(async () => {
      const response = await (
        removedId === undefined
          ? fetch(songsUrl, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ songIds: next.map((song) => song.id) }),
            })
          : fetch(`${songsUrl}?songIds=${removedId}`, { method: "DELETE" })
      ).catch(() => null)

      if (response?.ok) router.refresh()
      else {
        onChange({ songs, songCount: songs.length })
        showToast(text.saveFailed)
      }
      setSavingSongs(false)
    })
  }

  function moveSong(fromId: number, toId: number) {
    const from = songs.findIndex((song) => song.id === fromId)
    const to = songs.findIndex((song) => song.id === toId)
    if (from < 0 || to < 0 || from === to) return

    const next = [...songs]
    const [song] = next.splice(from, 1)
    next.splice(to, 0, song!)
    saveSongs(next)
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 pb-4">
      {canEdit ? (
        <PlaylistSettingsForm
          playlist={playlist}
          pendingWritesRef={pendingWritesRef}
          onSaved={({ name, visibility }) => onChange({ name, visibility })}
          onDeleted={() => {
            deleted.current = true
            onDeleted()
          }}
        />
      ) : null}
      <Accordion multiple defaultValue={["songs"]}>
        <PlaylistDescription
          playlist={playlist}
          canEdit={canEdit}
          pendingWritesRef={pendingWritesRef}
          deleted={deleted}
        />
        <AccordionItem value="songs">
          <AccordionTrigger>{text.songs}</AccordionTrigger>
          <AccordionPanel>
            <PlaylistDrawerSongs
              songs={songs}
              saving={savingSongs}
              onMove={canEdit ? moveSong : undefined}
              onRemove={
                canEdit
                  ? (id) =>
                      saveSongs(
                        songs.filter((song) => song.id !== id),
                        id
                      )
                  : undefined
              }
            />
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

export { PlaylistDetailsBody }
