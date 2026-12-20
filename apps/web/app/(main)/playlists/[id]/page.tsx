import { notFound } from "next/navigation"

import { getPlaylistById } from "@workspace/shared/mock-data"
import { Artwork } from "@/components/artwork"
import { PlayButton } from "@/components/play-button"
import { SaveButton } from "@/components/save-button"
import { ShareButton } from "@/components/share-button"
import { TrackActions } from "@/components/track-actions"

export default async function PlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const playlist = getPlaylistById(id)

  if (!playlist) {
    notFound()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <Artwork
          imageUrl={playlist.songs[0]?.imageUrl ?? null}
          className="w-full max-w-[230px] rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] text-am-label sm:text-[56px]">
            {playlist.name}
          </h1>

          <p className="max-w-xl text-[15px] leading-[1.55] text-am-secondary-label">
            {playlist.description}
          </p>

          <div className="flex items-center gap-3">
            <PlayButton
              title={playlist.name}
              artist=""
              spotifyUrl={null}
              appleMusicUrl={null}
            />

            <SaveButton />

            <ShareButton />
          </div>
        </div>
      </div>

      <ul className="flex flex-col pt-10">
        {playlist.songs.map((song, index) => (
          <li
            key={song.id}
            className="border-t border-black/[0.08] first:border-t-0"
          >
            <div className="group/row flex items-center gap-4 rounded-[8px] px-3 py-3.5 transition-colors hover:bg-black/[0.045]">
              <span className="w-6 shrink-0 text-[15px] text-am-secondary-label">
                {index + 1}
              </span>
              <Artwork
                imageUrl={song.imageUrl}
                className="size-10 rounded-[8px]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-medium text-am-label">
                  {song.title}
                </p>
                <p className="truncate text-[12.5px] leading-[16px] text-am-secondary-label">
                  {song.artist}
                </p>
              </div>
              <TrackActions trackTitle={song.title} />
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
