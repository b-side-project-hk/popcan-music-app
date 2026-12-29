import Link from "next/link"

import type { PlaylistDetail } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { RollingTitle } from "@/components/rolling-title"
import { TrackActions } from "@/components/track-actions"

function SongList({ songs }: { songs: PlaylistDetail["songs"] }) {
  return (
    <ul className="flex flex-col pt-10">
      {songs.map((song, index) => (
        <li
          key={song.id}
          className="border-t border-black/[0.08] first:border-t-0"
        >
          <div className="group/row group/title flex items-center gap-4 rounded-[8px] px-3 py-3.5 transition-colors hover:bg-black/[0.045]">
            <Link
              href={`/song/${song.id}`}
              className="flex min-w-0 flex-1 items-center gap-4"
            >
              <span className="w-6 shrink-0 text-[15px] text-am-secondary-label">
                {index + 1}
              </span>
              <Artwork
                imageUrl={song.imageUrl}
                className="size-10 rounded-[8px]"
              />
              <div className="min-w-0 flex-1">
                <RollingTitle className="text-[16px] font-medium text-am-label">
                  {song.title}
                </RollingTitle>
                <p className="truncate text-[12.5px] leading-[16px] text-am-secondary-label">
                  {song.artist}
                </p>
              </div>
            </Link>
            <TrackActions
              trackTitle={song.title}
              songId={song.id}
              isLiked={song.isLiked}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export { SongList }
