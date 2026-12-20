"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import type { MockSong } from "@workspace/shared/types"
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@workspace/ui/components/dropdown-menu"
import { Textarea } from "@workspace/ui/components/textarea"
import { AddSongsToPlaylistDrawerContent } from "@/components/add-songs-to-playlist-drawer-content"
import { DrawerShell } from "@/components/drawer-shell"
import { MoreOptionsButton } from "@/components/more-options-button"
import { PickerList } from "@/components/picker-list"
import { PlaylistArtwork } from "@/components/playlist-artwork"

const DESCRIPTION_MAX_LENGTH = 250

const FIELD_CLASS =
  "h-auto rounded-lg border-none bg-am-fill px-3.5 py-2.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function PlaylistDetailsDrawerContent({
  title,
  gradient,
  description,
  songs,
  canEdit = true,
}: {
  title: string
  gradient: string
  description: string
  songs: MockSong[]
  canEdit?: boolean
}) {
  const [descriptionValue, setDescriptionValue] = useState(description)

  return (
    <DrawerShell
      title={title}
      leading={<PlaylistArtwork gradient={gradient} />}
      footer={
        canEdit ? (
          <div className="flex w-full justify-center">
            <Dialog>
              <DialogTrigger
                render={
                  <Button
                    type="button"
                    className="h-8 gap-1 rounded-full bg-am-label px-3 text-[13px] font-semibold text-white hover:bg-am-label/85"
                  />
                }
              >
                <Plus className="size-3.5" strokeWidth={2.5} />
                Add songs
              </DialogTrigger>
              <AddSongsToPlaylistDrawerContent
                title={title}
                gradient={gradient}
              />
            </Dialog>
          </div>
        ) : undefined
      }
    >
      <div className="flex-1 overflow-y-auto px-8">
        <Accordion multiple defaultValue={["Songs"]}>
          <AccordionItem value="Description">
            <AccordionTrigger>Description</AccordionTrigger>
            <AccordionPanel>
              <label className="flex flex-col gap-1.5">
                <span className="sr-only">Description</span>
                <Textarea
                  value={descriptionValue}
                  onChange={
                    canEdit
                      ? (e) => setDescriptionValue(e.target.value)
                      : undefined
                  }
                  readOnly={!canEdit}
                  maxLength={DESCRIPTION_MAX_LENGTH}
                  aria-label="Description"
                  rows={3}
                  className={FIELD_CLASS}
                />
                {canEdit ? (
                  <span className="self-end text-[12px] text-am-secondary-label">
                    {descriptionValue.length}/{DESCRIPTION_MAX_LENGTH}
                  </span>
                ) : null}
              </label>
            </AccordionPanel>
          </AccordionItem>

          <AccordionItem value="Songs">
            <AccordionTrigger>Songs</AccordionTrigger>
            <AccordionPanel>
              <PickerList
                items={songs}
                getKey={(song) => `${song.title}-${song.artist}`}
                matchesQuery={(song, q) =>
                  song.title.toLowerCase().includes(q) ||
                  song.artist.toLowerCase().includes(q)
                }
                emptyMessage="No songs found."
                searchClassName=""
                listClassName="flex flex-col"
                renderItem={(song) => (
                  <div className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.045]">
                    <div
                      className="size-12 shrink-0 rounded-[8px]"
                      style={{ backgroundImage: song.gradient }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] leading-[18px] font-semibold text-am-label">
                        {song.title}
                      </p>
                      <p className="truncate text-[13px] leading-[16px] text-am-secondary-label">
                        {song.artist}
                      </p>
                    </div>
                    <MoreOptionsButton label={`More options for ${song.title}`}>
                      <DropdownMenuItem>View this song</DropdownMenuItem>
                      {canEdit ? (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">
                            Remove
                          </DropdownMenuItem>
                        </>
                      ) : null}
                    </MoreOptionsButton>
                  </div>
                )}
              />
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </div>
    </DrawerShell>
  )
}

export { PlaylistDetailsDrawerContent }
