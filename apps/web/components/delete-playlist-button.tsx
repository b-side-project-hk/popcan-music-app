"use client"

import { useState, type RefObject } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"

function DeletePlaylistButton({
  playlistId,
  pendingWritesRef,
  onDeleted,
}: {
  playlistId: string
  pendingWritesRef: RefObject<Promise<void>>
  onDeleted: () => void
}) {
  const router = useRouter()
  const text = useText().playlists
  const showToast = useToast()
  const [pending, setPending] = useState(false)

  function remove() {
    if (!window.confirm(text.confirmDelete)) return
    setPending(true)
    pendingWritesRef.current = pendingWritesRef.current.then(async () => {
      const response = await fetch(`/api/playlists/${playlistId}`, {
        method: "DELETE",
      }).catch(() => null)
      if (response?.ok) {
        onDeleted()
        router.refresh()
      } else {
        showToast(text.deleteFailed)
        setPending(false)
      }
    })
  }

  return (
    <Button
      type="button"
      variant="ghost"
      className="text-destructive"
      disabled={pending}
      onClick={remove}
    >
      {text.delete}
    </Button>
  )
}

export { DeletePlaylistButton }
