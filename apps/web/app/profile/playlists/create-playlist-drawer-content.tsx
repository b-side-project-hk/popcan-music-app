"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { DrawerShell } from "@/components/drawer-shell"
import { SelectMenu } from "@/components/select-menu"

const VISIBILITY_OPTIONS = ["Public", "Unlisted", "Private"] as const
type Visibility = (typeof VISIBILITY_OPTIONS)[number]

const DESCRIPTION_MAX_LENGTH = 250

const FIELD_CLASS =
  "h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function CreatePlaylistDrawerContent() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [visibility, setVisibility] = useState<Visibility>("Public")

  return (
    <DrawerShell
      title="Create a playlist"
      footer={
        <Button
          type="button"
          className="h-10 w-fit rounded-full bg-am-red px-6 text-[14px] font-semibold text-white hover:bg-am-red/90"
        >
          Create
        </Button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-8 pb-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            Name
          </span>
          <Input
            value={name}
            onValueChange={setName}
            placeholder="Playlist name"
            aria-label="Name"
            className={FIELD_CLASS}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            Description (Optional)
          </span>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={DESCRIPTION_MAX_LENGTH}
            placeholder="Add an optional description"
            aria-label="Description (Optional)"
            rows={3}
            className={`${FIELD_CLASS} h-auto py-2.5`}
          />
          <span className="self-end text-[12px] text-am-secondary-label">
            {description.length}/{DESCRIPTION_MAX_LENGTH}
          </span>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-medium text-am-label/70">
            Choose Visibility
          </span>
          <SelectMenu
            value={visibility}
            options={VISIBILITY_OPTIONS}
            onChange={(value) => setVisibility(value as Visibility)}
            contentClassName="w-[var(--anchor-width)]"
            trigger={
              <button
                type="button"
                aria-label="Choose Visibility"
                className={`${FIELD_CLASS} flex w-full items-center justify-between`}
              >
                {visibility}
                <ChevronDown
                  className="size-4 shrink-0 text-am-secondary-label"
                  strokeWidth={2.2}
                />
              </button>
            }
          />
        </div>
      </div>
    </DrawerShell>
  )
}

export { CreatePlaylistDrawerContent }
