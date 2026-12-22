"use client"

import { useState, type RefObject } from "react"
import { useRouter } from "next/navigation"

import { MAX_PLAYLIST_NAME_LENGTH } from "@workspace/shared/schemas/playlists"
import type { PlaylistSettings } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { VisibilityField } from "@/components/visibility-field"

function PlaylistSettingsForm({
  playlist,
  pendingWritesRef,
  onSaved,
  onDeleted,
}: {
  playlist: PlaylistSettings
  pendingWritesRef: RefObject<Promise<void>>
  onSaved: (settings: PlaylistSettings) => void
  onDeleted: () => void
}) {
  const router = useRouter()
  const text = useText().playlists
  const showToast = useToast()
  const [name, setName] = useState(playlist.name)
  const [visibility, setVisibility] = useState(playlist.visibility)
  const [pending, setPending] = useState(false)
  const url = `/api/playlists/${playlist.id}`
  const changed =
    name.trim() !== playlist.name || visibility !== playlist.visibility

  function save() {
    setPending(true)
    pendingWritesRef.current = pendingWritesRef.current.then(async () => {
      try {
        const response = await fetch(url, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, visibility }),
        })
        if (!response.ok) throw new Error("Request failed")
        const settings: PlaylistSettings = await response.json()
        setName(settings.name)
        setVisibility(settings.visibility)
        onSaved(settings)
        router.refresh()
      } catch {
        setName(playlist.name)
        setVisibility(playlist.visibility)
        showToast(text.saveFailed)
      } finally {
        setPending(false)
      }
    })
  }

  function remove() {
    if (!window.confirm(text.confirmDelete)) return
    setPending(true)
    pendingWritesRef.current = pendingWritesRef.current.then(async () => {
      const response = await fetch(url, { method: "DELETE" }).catch(() => null)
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
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!pending && changed && name.trim()) save()
      }}
    >
      <fieldset disabled={pending} className="flex flex-col gap-3 pb-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            {text.name}
          </span>
          <Input
            value={name}
            onValueChange={setName}
            maxLength={MAX_PLAYLIST_NAME_LENGTH}
            className="h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none focus-visible:ring-0"
          />
        </label>
        <VisibilityField value={visibility} onChange={setVisibility} />
        <div className="flex flex-wrap justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            className="text-destructive"
            onClick={() => remove()}
          >
            {text.delete}
          </Button>
          <Button type="submit" disabled={!changed || !name.trim()}>
            {text.saveChanges}
          </Button>
        </div>
      </fieldset>
    </form>
  )
}

export { PlaylistSettingsForm }
