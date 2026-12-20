"use client"

import { useState } from "react"

import type { Playlist } from "@workspace/shared/types"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { CarouselNavButton } from "@/components/carousel-nav-button"
import { MoreOptionsButton } from "@/components/more-options-button"
import { PlaylistActions } from "@/components/playlist-actions"
import { PlaylistMeta } from "@/components/playlist-meta"

const PAGE_SIZE = 3
// Buttons float on the card's own edge, vertically centered on the 2nd song row.
const NAV_BUTTON_CENTER_Y = 155
const NAV_BUTTON_VISIBILITY =
  "opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"

function PlaylistCard({
  title,
  creator,
  songCount,
  songs,
  gradient,
  description,
  showSaveButton,
  showAddButton,
  canEdit,
}: Playlist & {
  showSaveButton?: boolean
  showAddButton?: boolean
  canEdit?: boolean
}) {
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(songs.length / PAGE_SIZE)
  const visibleSongs = songs.slice(
    page * PAGE_SIZE,
    page * PAGE_SIZE + PAGE_SIZE
  )
  const emptySlotCount = PAGE_SIZE - visibleSongs.length
  const canGoLeft = page > 0
  const canGoRight = page < totalPages - 1

  return (
    <div className="group relative w-60 shrink-0 rounded-[12px] bg-am-fill p-4">
      <p className="truncate text-[16px] leading-[20px] font-bold text-am-label">
        {title}
      </p>
      <div className="pt-1">
        <PlaylistMeta creator={creator} songCount={songCount} />
      </div>

      <ul className="mt-3.5">
        {visibleSongs.map((song) => (
          <li
            key={song.title}
            className="border-b border-black/[0.06] last:border-0"
          >
            <div className="flex items-center gap-2.5 rounded-[8px] px-1.5 py-2 transition-colors hover:bg-black/[0.045]">
              <div
                className="size-10 shrink-0 rounded-[8px]"
                style={{ backgroundImage: song.gradient }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] leading-[17px] font-semibold text-am-label">
                  {song.title}
                </p>
                <p className="truncate text-[12.5px] leading-[16px] text-am-secondary-label">
                  {song.artist}
                </p>
              </div>

              <MoreOptionsButton label={`More options for ${song.title}`}>
                <DropdownMenuItem>View this song</DropdownMenuItem>
              </MoreOptionsButton>
            </div>
          </li>
        ))}

        {Array.from({ length: emptySlotCount }).map((_, index) => (
          <li key={`empty-${index}`} aria-hidden="true">
            <div className="flex items-center gap-2.5 px-1.5 py-2">
              <div className="size-10 shrink-0" />
            </div>
          </li>
        ))}
      </ul>

      {canGoLeft ? (
        <CarouselNavButton
          direction="left"
          ariaLabel={`Show previous songs in ${title}`}
          onClick={() => setPage((current) => current - 1)}
          centerY={NAV_BUTTON_CENTER_Y}
          className={NAV_BUTTON_VISIBILITY}
        />
      ) : null}

      {canGoRight ? (
        <CarouselNavButton
          direction="right"
          ariaLabel={`Show more songs in ${title}`}
          onClick={() => setPage((current) => current + 1)}
          centerY={NAV_BUTTON_CENTER_Y}
          className={NAV_BUTTON_VISIBILITY}
        />
      ) : null}

      <div className="pt-3.5">
        <PlaylistActions
          title={title}
          gradient={gradient}
          description={description}
          songs={songs}
          showSaveButton={showSaveButton}
          showAddButton={showAddButton}
          canEdit={canEdit}
        />
      </div>
    </div>
  )
}

export { PlaylistCard }
