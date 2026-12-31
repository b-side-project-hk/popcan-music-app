"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { useRouter } from "next/navigation"

import { MAX_PLAYLIST_NAME_LENGTH } from "@workspace/shared/schemas/playlists"
import type { PlaylistSettings } from "@workspace/shared/types"
import { Textarea } from "@workspace/ui/components/textarea"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { updatePlaylist } from "@/lib/update-playlist"

// The panel title, as a field. A text area, so that a long name wraps.
function PlaylistName({
  playlist,
  pendingWritesRef,
  deleted,
  onSaved,
}: {
  playlist: PlaylistSettings
  pendingWritesRef: RefObject<Promise<void>>
  deleted: RefObject<boolean>
  onSaved: (name: string) => void
}) {
  const router = useRouter()
  const text = useText().playlists
  const showToast = useToast()
  const [name, setName] = useState(playlist.name)
  const lastSaved = useRef(playlist.name)
  const flush = useRef<(() => void) | null>(null)

  // Closing the panel with Escape does not blur the field.
  useEffect(() => () => flush.current?.(), [])

  function change(value: string) {
    setName(value)
    flush.current = () => {
      flush.current = null
      const next = value.trim() || lastSaved.current
      setName(next)
      pendingWritesRef.current = pendingWritesRef.current.then(async () => {
        if (deleted.current || lastSaved.current === next) return
        const settings = await updatePlaylist(playlist.id, { name: next })
        if (settings) {
          lastSaved.current = settings.name
          onSaved(settings.name)
          router.refresh()
        } else {
          // Keep anything typed while this was saving.
          setName((current) => (current === next ? lastSaved.current : current))
          showToast(text.saveFailed)
        }
      })
    }
  }

  return (
    <Textarea
      value={name}
      onChange={(event) => change(event.target.value.replace(/\s*\n\s*/g, " "))}
      onBlur={() => flush.current?.()}
      onKeyDown={(event) => {
        // Enter also picks a word in Chinese input methods.
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return
        event.preventDefault()
        event.currentTarget.blur()
      }}
      maxLength={MAX_PLAYLIST_NAME_LENGTH}
      aria-label={text.name}
      rows={1}
      className="-ml-1.5 field-sizing-content min-h-0 border-none bg-am-fill px-1.5 py-1 text-[20px] font-bold tracking-[-0.02em] wrap-anywhere text-am-label focus-visible:ring-0"
    />
  )
}

export { PlaylistName }
