"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUp } from "lucide-react"

import type { SongSummary } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { Artwork } from "@/components/artwork"
import { MoreOptionsButton } from "@/components/more-options-button"
import { PickerList } from "@/components/picker-list"
import { RollingTitle } from "@/components/rolling-title"
import { useText } from "@/components/text-provider"

function PlaylistDrawerSongs({
  songs,
  saving,
  onMove,
  onRemove,
}: {
  songs: SongSummary[]
  saving: boolean
  onMove?: (fromId: number, toId: number) => void
  onRemove?: (songId: number) => void
}) {
  const { playlists: text, media } = useText()
  const [query, setQuery] = useState("")
  const draggedSong = useRef<number | null>(null)
  const canReorder = Boolean(onMove) && !query.trim()

  return (
    <PickerList
      items={songs}
      getKey={(song) => String(song.id)}
      query={query}
      onQueryChange={setQuery}
      matchesQuery={(song, q) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q)
      }
      emptyMessage={songs.length === 0 ? text.noSongs : media.noSongs}
      searchClassName=""
      listClassName="flex flex-col"
      renderItem={(song) => {
        const index = songs.indexOf(song)
        const previous = songs[index - 1]
        const next = songs[index + 1]

        return (
          <div
            className="group/song group/title flex items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.045]"
            draggable={canReorder && !saving}
            onDragStart={(event) => {
              if (!canReorder || saving) {
                event.preventDefault()
                return
              }
              draggedSong.current = song.id
              event.dataTransfer.effectAllowed = "move"
              event.dataTransfer.setData("text/plain", String(song.id))
            }}
            onDragEnd={() => {
              draggedSong.current = null
            }}
            onDragOver={(event) => {
              if (canReorder && !saving && draggedSong.current !== null) {
                event.preventDefault()
                event.dataTransfer.dropEffect = "move"
              }
            }}
            onDrop={(event) => {
              if (!canReorder || saving || draggedSong.current === null) return
              event.preventDefault()
              onMove?.(draggedSong.current, song.id)
              draggedSong.current = null
            }}
          >
            {/* Dragging must move the row, not the link. */}
            <Link
              href={`/song/${song.id}`}
              draggable={false}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <Artwork
                imageUrl={song.imageUrl}
                className="size-12 rounded-[8px]"
              />
              <div className="min-w-0 flex-1">
                <RollingTitle className="text-[14px] leading-[18px] font-semibold text-am-label">
                  {song.title}
                </RollingTitle>
                <p className="truncate text-[13px] leading-[16px] text-am-secondary-label">
                  {song.artist}
                </p>
              </div>
            </Link>
            {canReorder ? (
              <div className="flex gap-0.5 opacity-0 transition-opacity group-focus-within/song:opacity-100 group-hover/song:opacity-100 [@media(any-pointer:coarse)]:opacity-100 [@media(hover:none)]:opacity-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={text.moveSongUp.replace("{title}", song.title)}
                  disabled={!previous || saving}
                  onClick={() => previous && onMove?.(song.id, previous.id)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={text.moveSongDown.replace("{title}", song.title)}
                  disabled={!next || saving}
                  onClick={() => next && onMove?.(song.id, next.id)}
                >
                  <ArrowDown />
                </Button>
              </div>
            ) : null}
            {onRemove ? (
              <MoreOptionsButton
                label={text.moreOptions.replace("{title}", song.title)}
              >
                <DropdownMenuItem
                  className="text-destructive"
                  disabled={saving}
                  onClick={() => onRemove(song.id)}
                >
                  {text.removeSong}
                </DropdownMenuItem>
              </MoreOptionsButton>
            ) : null}
          </div>
        )
      }}
    />
  )
}

export { PlaylistDrawerSongs }
