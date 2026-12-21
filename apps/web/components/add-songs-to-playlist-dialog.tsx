"use client"

import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type RefObject,
} from "react"
import { useRouter } from "next/navigation"
import { Check, Plus } from "lucide-react"

import type { PlaylistDetail, SongListItem } from "@workspace/shared/types"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { BurstToggleButton } from "@/components/burst-toggle-button"
import { DrawerShell } from "@/components/drawer-shell"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { PlaylistArtwork } from "@/components/playlist-artwork"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"
import { useText } from "@/components/text-provider"
import { changePlaylistSongs } from "@/lib/playlist-songs"

function AddSongsToPlaylistDialog({
  playlistId,
  title,
  imageUrl,
  trigger,
  pendingWritesRef: parentWritesRef,
  onSongsChange,
}: {
  playlistId: string
  title: string
  imageUrl: string | null
  trigger: ReactElement
  pendingWritesRef?: RefObject<Promise<void>>
  onSongsChange?: (songs: PlaylistDetail["songs"]) => void
}) {
  const text = useText()
  const router = useRouter()
  const showToast = useToast()
  const openSignIn = useSignInPopup()
  const [open, setOpen] = useState(false)
  const [songs, setSongs] = useState<PlaylistDetail["songs"] | null>(null)
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const ownWritesRef = useRef(Promise.resolve())
  const pendingWritesRef = parentWritesRef ?? ownWritesRef

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()

    async function load() {
      await pendingWritesRef.current
      if (controller.signal.aborted) return
      try {
        const response = await fetch(`/api/playlists/${playlistId}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("Request failed")
        const playlist: PlaylistDetail = await response.json()
        if (!controller.signal.aborted) setSongs(playlist.songs)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }

    void load()
    return () => controller.abort()
  }, [open, playlistId, pendingWritesRef])

  function toggle(song: SongListItem, added: boolean) {
    if (saving || songs === null) return false
    const next = added
      ? songs.filter((item) => item.id !== song.id)
      : [...songs, song]
    setSaving(true)
    setSongs(next)
    pendingWritesRef.current = pendingWritesRef.current.then(async () => {
      const response = await changePlaylistSongs(playlistId, [song.id], !added)
      if (response?.ok) {
        onSongsChange?.(next)
        router.refresh()
      } else {
        setSongs(songs)
        if (response?.status === 401) openSignIn()
        else showToast(text.playlists.saveFailed)
      }
      setSaving(false)
    })
    return true
  }

  const cover = songs ? (songs[0]?.imageUrl ?? null) : imageUrl
  const leading = <PlaylistArtwork imageUrl={cover} />

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && saving) {
          void pendingWritesRef.current.then(() => setOpen(false))
          return
        }
        if (next) {
          setSongs(null)
          setFailed(false)
        }
        setOpen(next)
      }}
    >
      <DialogTrigger render={trigger} />
      {songs ? (
        <SongPickerDrawerContent
          title={title}
          leading={leading}
          songsOnly
          action={(song) => {
            const added = songs.some((item) => item.id === song.id)
            return (
              <BurstToggleButton
                icon={added ? <Check /> : <Plus />}
                activeLabel={text.playlists.removeSongFrom
                  .replace("{song}", song.title)
                  .replace("{playlist}", title)}
                inactiveLabel={text.playlists.addSongTo
                  .replace("{song}", song.title)
                  .replace("{playlist}", title)}
                size="sm"
                active={added}
                disabled={saving}
                fillOnActive={false}
                onToggle={() => toggle(song, added)}
              />
            )
          }}
        />
      ) : (
        <DrawerShell title={title} leading={leading}>
          <p role={failed ? "alert" : "status"} className="px-8">
            {failed ? text.media.loadFailed : text.media.loading}
          </p>
        </DrawerShell>
      )}
    </Dialog>
  )
}

export { AddSongsToPlaylistDialog }
