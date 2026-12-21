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

const FIELD_CLASS =
  "h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function CreatePlaylistDrawerContent({ onClose }: { onClose: () => void }) {
  const text = useText().playlists
  const router = useRouter()
  const openSignInPopup = useSignInPopup()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [visibility, setVisibility] = useState<Visibility>("public")
  const [creating, setCreating] = useState(false)
  const [failed, setFailed] = useState(false)

  async function create() {
    setCreating(true)
    setFailed(false)
    const response = await fetch("/api/playlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, visibility }),
    }).catch(() => null)

    if (response?.ok) {
      router.refresh()
      onClose()
      return
    }
    setCreating(false)
    // The session can end while the page is open.
    if (response?.status === 401) openSignInPopup()
    else setFailed(true)
  }

  return (
    <DrawerShell
      title={text.createTitle}
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          {failed ? (
            <p role="alert" className="text-[13px] text-am-red">
              {text.createFailed}
            </p>
          ) : null}
          <Button
            type="button"
            disabled={!name.trim() || creating}
            onClick={() => void create()}
            className="h-10 w-fit rounded-full bg-am-red px-6 text-[14px] font-semibold text-white hover:bg-am-red/90"
          >
            {text.create}
          </Button>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 pb-4">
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
      </div>
    </DrawerShell>
  )
}

export { CreatePlaylistDrawerContent }
