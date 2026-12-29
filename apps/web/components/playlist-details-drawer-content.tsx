"use client"

import { useEffect, useRef, useState } from "react"

import type { PlaylistDetail } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { DeletePlaylistButton } from "@/components/delete-playlist-button"
import { DrawerShell } from "@/components/drawer-shell"
import { PlaylistArtwork } from "@/components/playlist-artwork"
import { PlaylistDetailsBody } from "@/components/playlist-details-body"
import { PlaylistName } from "@/components/playlist-name"
import { useText } from "@/components/text-provider"

function PlaylistDetailsDrawerContent({
  playlistId,
  title,
  imageUrl,
  canEdit,
}: {
  playlistId: string
  title: string
  imageUrl: string | null
  canEdit: boolean
}) {
  const text = useText()
  const [open, setOpen] = useState(false)
  const [playlist, setPlaylist] = useState<PlaylistDetail | null>(null)
  const [failed, setFailed] = useState(false)
  const pendingWritesRef = useRef(Promise.resolve())
  const deleted = useRef(false)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()

    async function load() {
      // Reopening waits for writes from the previous panel.
      await pendingWritesRef.current
      if (controller.signal.aborted) return
      try {
        const response = await fetch(`/api/playlists/${playlistId}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("Request failed")
        const data: PlaylistDetail = await response.json()
        if (!controller.signal.aborted) setPlaylist(data)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }

    void load()
    return () => controller.abort()
  }, [open, playlistId])

  const cover = playlist ? (playlist.songs[0]?.imageUrl ?? null) : imageUrl

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setPlaylist(null)
          setFailed(false)
        }
        setOpen(next)
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full bg-white px-3 text-[13px] font-semibold text-am-label"
          />
        }
      >
        {canEdit ? text.playlists.edit : text.playlists.viewDetails}
      </DialogTrigger>
      <DrawerShell
        title={playlist?.name ?? title}
        titleField={
          playlist && canEdit ? (
            <PlaylistName
              playlist={playlist}
              pendingWritesRef={pendingWritesRef}
              deleted={deleted}
              onSaved={(name) =>
                setPlaylist((current) => current && { ...current, name })
              }
            />
          ) : null
        }
        leading={<PlaylistArtwork imageUrl={cover} />}
        footer={
          open && playlist && canEdit ? (
            <DeletePlaylistButton
              playlistId={playlistId}
              pendingWritesRef={pendingWritesRef}
              onDeleted={() => {
                deleted.current = true
                setOpen(false)
              }}
            />
          ) : null
        }
      >
        {open && playlist ? (
          <PlaylistDetailsBody
            playlist={playlist}
            canEdit={canEdit}
            pendingWritesRef={pendingWritesRef}
            deleted={deleted}
            onChange={(changes) =>
              setPlaylist((current) => current && { ...current, ...changes })
            }
          />
        ) : open ? (
          <p role={failed ? "alert" : "status"} className="px-8">
            {failed ? text.media.loadFailed : text.media.loading}
          </p>
        ) : null}
      </DrawerShell>
    </Dialog>
  )
}

export { PlaylistDetailsDrawerContent }
