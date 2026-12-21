"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import type { SongSummary } from "@workspace/shared/types"
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { Textarea } from "@workspace/ui/components/textarea"
import { AddSongsToPlaylistDrawerContent } from "@/components/add-songs-to-playlist-drawer-content"
import { DrawerShell } from "@/components/drawer-shell"
import { PlaylistArtwork } from "@/components/playlist-artwork"
import { PlaylistDescription } from "@/components/playlist-description"
import { PlaylistDrawerSongs } from "@/components/playlist-drawer-songs"
import { useText } from "@/components/text-provider"

const DESCRIPTION_MAX_LENGTH = 250

const FIELD_CLASS =
  "h-auto rounded-lg border-none bg-am-fill px-3.5 py-2.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function PlaylistDetailsDrawerContent({
  playlistId,
  title,
  imageUrl,
  description,
  songs,
  canEdit = true,
}: {
  playlistId: string
  title: string
  imageUrl: string | null
  description?: string
  songs: SongSummary[]
  canEdit?: boolean
}) {
  const [descriptionValue, setDescriptionValue] = useState(description ?? "")
  const text = useText().playlists

  return (
    <DrawerShell
      title={title}
      leading={<PlaylistArtwork imageUrl={imageUrl} />}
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
                imageUrl={imageUrl}
              />
            </Dialog>
          </div>
        ) : undefined
      }
    >
      <div className="flex-1 overflow-y-auto px-8">
        <Accordion multiple defaultValue={["Songs"]}>
          <AccordionItem value="Description">
            <AccordionTrigger>{text.description}</AccordionTrigger>
            <AccordionPanel>
              {canEdit ? (
                <label className="flex flex-col gap-1.5">
                  <span className="sr-only">{text.description}</span>
                  <Textarea
                    value={descriptionValue}
                    onChange={(e) => setDescriptionValue(e.target.value)}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    aria-label={text.description}
                    rows={3}
                    className={FIELD_CLASS}
                  />
                  <span className="self-end text-[12px] text-am-secondary-label">
                    {descriptionValue.length}/{DESCRIPTION_MAX_LENGTH}
                  </span>
                </label>
              ) : (
                <PlaylistDescription
                  playlistId={playlistId}
                  description={description}
                />
              )}
            </AccordionPanel>
          </AccordionItem>

          <AccordionItem value="Songs">
            <AccordionTrigger>{text.songs}</AccordionTrigger>
            <AccordionPanel>
              <PlaylistDrawerSongs songs={songs} canEdit={canEdit} />
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </div>
    </DrawerShell>
  )
}

export { PlaylistDetailsDrawerContent }
