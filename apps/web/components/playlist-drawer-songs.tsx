"use client"

import Link from "next/link"

import type { SongSummary } from "@workspace/shared/types"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@workspace/ui/components/dropdown-menu"
import { Artwork } from "@/components/artwork"
import { MoreOptionsButton } from "@/components/more-options-button"
import { PickerList } from "@/components/picker-list"
import { useText } from "@/components/text-provider"

// The songs in the "View Details" panel, with a search by title or artist.
function PlaylistDrawerSongs({
  songs,
  canEdit,
}: {
  songs: SongSummary[]
  canEdit: boolean
}) {
  const text = useText()

  return (
    <PickerList
      items={songs}
      getKey={(song) => String(song.id)}
      matchesQuery={(song, q) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q)
      }
      emptyMessage={
        songs.length === 0 ? text.playlists.noSongs : text.media.noSongs
      }
      searchClassName=""
      listClassName="flex flex-col"
      renderItem={(song) => (
        <div className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.045]">
          <Artwork imageUrl={song.imageUrl} className="size-12 rounded-[8px]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] leading-[18px] font-semibold text-am-label">
              {song.title}
            </p>
            <p className="truncate text-[13px] leading-[16px] text-am-secondary-label">
              {song.artist}
            </p>
          </div>
          <MoreOptionsButton
            label={text.playlists.moreOptions.replace("{title}", song.title)}
          >
            <DropdownMenuItem render={<Link href={`/song/${song.id}`} />}>
              {text.playlists.viewSong}
            </DropdownMenuItem>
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
  )
}

export { PlaylistDrawerSongs }
