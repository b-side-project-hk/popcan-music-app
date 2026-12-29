"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import {
  MAX_PLAYLIST_DESCRIPTION_LENGTH,
  MAX_PLAYLIST_NAME_LENGTH,
} from "@workspace/shared/schemas/playlists"
import type { Visibility } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { DrawerShell } from "@/components/drawer-shell"
import { useSignInPopup } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"
import { VisibilityField } from "@/components/visibility-field"
import { changePlaylistSongs } from "@/lib/playlist-songs"

const FIELD_CLASS =
  "h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function CreatePlaylistDrawerContent({
  onClose,
  songIds,
  initialName = "",
  onCreatingChange,
}: {
  onClose: () => void
  songIds?: number[]
  initialName?: string
  onCreatingChange?: (creating: boolean) => void
}) {
  const text = useText().playlists
  const router = useRouter()
  const openSignInPopup = useSignInPopup()
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState("")
  const [visibility, setVisibility] = useState<Visibility>("public")
  const [creating, setCreating] = useState(false)
  const [createdId, setCreatedId] = useState<string | null>(null)
  const [error, setError] = useState("")

  async function create() {
    setCreating(true)
    onCreatingChange?.(true)
    setError("")
    let id = createdId

    try {
      if (!id) {
        const response = await fetch("/api/playlists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, description, visibility }),
        })
        if (response.status === 401) {
          openSignInPopup()
          return
        }
        if (!response.ok) throw new Error("Request failed")
        const result: { id: string } = await response.json()
        id = result.id
        setCreatedId(id)
      }

      if (songIds?.length) {
        const response = await changePlaylistSongs(id, songIds, true)
        if (!response?.ok) {
          if (response?.status === 401) openSignInPopup()
          setError(text.createdButSongsFailed)
          return
        }
      }

      router.refresh()
      onClose()
    } catch {
      setError(text.createFailed)
    } finally {
      setCreating(false)
      onCreatingChange?.(false)
    }
  }

  return (
    <DrawerShell
      title={text.createTitle}
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          {error ? (
            <p role="alert" className="text-[13px] text-destructive">
              {error}
            </p>
          ) : null}
          <Button
            type="button"
            disabled={!name.trim() || creating}
            onClick={() => void create()}
            className="h-10 w-fit rounded-full px-6 text-[14px] font-semibold"
          >
            {createdId ? text.addSongs : text.create}
          </Button>
        </div>
      }
    >
      <fieldset
        disabled={creating || createdId !== null}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 pb-4"
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            {text.name}
          </span>
          <Input
            value={name}
            onValueChange={setName}
            maxLength={MAX_PLAYLIST_NAME_LENGTH}
            placeholder={text.namePlaceholder}
            aria-label={text.name}
            className={FIELD_CLASS}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            {text.descriptionOptional}
          </span>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={MAX_PLAYLIST_DESCRIPTION_LENGTH}
            placeholder={text.descriptionPlaceholder}
            aria-label={text.descriptionOptional}
            rows={3}
            className={`${FIELD_CLASS} h-auto py-2.5`}
          />
          <span className="self-end text-[12px] text-am-secondary-label">
            {description.length}/{MAX_PLAYLIST_DESCRIPTION_LENGTH}
          </span>
        </label>

        <VisibilityField value={visibility} onChange={setVisibility} />
      </fieldset>
    </DrawerShell>
  )
}

export { CreatePlaylistDrawerContent }
