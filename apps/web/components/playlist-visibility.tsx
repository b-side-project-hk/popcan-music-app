"use client"

import { useRef, useState, type RefObject } from "react"

import type { PlaylistSettings, Visibility } from "@workspace/shared/types"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { VisibilityField } from "@/components/visibility-field"
import { updatePlaylist } from "@/lib/update-playlist"

function PlaylistVisibility({
  playlist,
  pendingWritesRef,
  deleted,
}: {
  playlist: PlaylistSettings
  pendingWritesRef: RefObject<Promise<void>>
  deleted: RefObject<boolean>
}) {
  const text = useText().playlists
  const showToast = useToast()
  const [visibility, setVisibility] = useState(playlist.visibility)
  const lastSaved = useRef(playlist.visibility)

  function change(next: Visibility) {
    setVisibility(next)
    pendingWritesRef.current = pendingWritesRef.current.then(async () => {
      if (deleted.current || lastSaved.current === next) return
      const settings = await updatePlaylist(playlist.id, { visibility: next })
      if (settings) {
        lastSaved.current = settings.visibility
      } else {
        // Keep a newer choice made while this was saving.
        setVisibility((current) =>
          current === next ? lastSaved.current : current
        )
        showToast(text.saveFailed)
      }
    })
  }

  return (
    <div className="pb-3">
      <VisibilityField value={visibility} onChange={change} />
    </div>
  )
}

export { PlaylistVisibility }
