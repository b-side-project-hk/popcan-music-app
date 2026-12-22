"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

import { MAX_PLAYLIST_DESCRIPTION_LENGTH } from "@workspace/shared/schemas/playlists"
import type { PlaylistSettings } from "@workspace/shared/types"
import {
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { Textarea } from "@workspace/ui/components/textarea"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"

const SAVE_DELAY_MS = 400

function PlaylistDescription({
  playlist,
  canEdit,
  pendingWritesRef,
  deleted,
}: {
  playlist: PlaylistSettings
  canEdit: boolean
  pendingWritesRef: RefObject<Promise<void>>
  deleted: RefObject<boolean>
}) {
  const text = useText().playlists
  const showToast = useToast()
  const initial = playlist.description ?? ""
  const [description, setDescription] = useState(initial)
  const [saved, setSaved] = useState(false)
  const lastSaved = useRef(initial)
  const draft = useRef(initial)
  const mounted = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const flush = useRef<(() => void) | null>(null)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
      flush.current?.()
    }
  }, [])

  function change(value: string) {
    draft.current = value
    setDescription(value)
    setSaved(false)
    clearTimeout(timer.current)

    function save() {
      flush.current = null
      pendingWritesRef.current = pendingWritesRef.current.then(async () => {
        if (deleted.current || lastSaved.current === value) return
        try {
          const response = await fetch(`/api/playlists/${playlist.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ description: value }),
            keepalive: true,
          })
          if (!response.ok) throw new Error("Request failed")
          const settings: PlaylistSettings = await response.json()
          lastSaved.current = settings.description ?? ""
          if (mounted.current && draft.current === value) {
            draft.current = lastSaved.current
            setDescription(lastSaved.current)
            setSaved(true)
          }
        } catch {
          if (mounted.current && draft.current === value) {
            draft.current = lastSaved.current
            setDescription(lastSaved.current)
          }
          showToast(text.saveFailed)
        }
      })
    }

    flush.current = save
    timer.current = setTimeout(save, SAVE_DELAY_MS)
  }

  return (
    <AccordionItem value="description">
      <AccordionTrigger>{text.description}</AccordionTrigger>
      <AccordionPanel>
        {canEdit ? (
          <label className="flex flex-col gap-1.5">
            <Textarea
              value={description}
              onChange={(event) => change(event.target.value)}
              maxLength={MAX_PLAYLIST_DESCRIPTION_LENGTH}
              aria-label={text.description}
              rows={3}
              className="h-auto rounded-lg border-none bg-am-fill px-3.5 py-2.5 text-[14px] text-am-label shadow-none focus-visible:ring-0"
            />
            <span className="flex justify-between text-[12px] text-am-secondary-label">
              <span role="status">{saved ? text.descriptionSaved : ""}</span>
              <span>
                {description.length}/{MAX_PLAYLIST_DESCRIPTION_LENGTH}
              </span>
            </span>
          </label>
        ) : (
          <p className="whitespace-pre-line">{initial || text.noDescription}</p>
        )}
      </AccordionPanel>
    </AccordionItem>
  )
}

export { PlaylistDescription }
