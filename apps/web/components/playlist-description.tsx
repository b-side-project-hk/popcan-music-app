"use client"

import { useEffect, useState } from "react"

import type { PlaylistDetail } from "@workspace/shared/types"
import { useText } from "@/components/text-provider"

// Lists do not send the description, so it is loaded when this first shows.
function PlaylistDescription({ playlistId }: { playlistId: string }) {
  const text = useText()
  const [loaded, setLoaded] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch(`/api/playlists/${playlistId}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("Request failed")
        const playlist: PlaylistDetail = await response.json()
        setLoaded(playlist.description ?? "")
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }

    void load()
    return () => controller.abort()
  }, [playlistId])

  if (failed) return <p role="alert">{text.media.loadFailed}</p>
  if (loaded === null) return <p role="status">{text.media.loading}</p>
  return (
    <p className="whitespace-pre-line">
      {loaded || text.playlists.noDescription}
    </p>
  )
}

export { PlaylistDescription }
