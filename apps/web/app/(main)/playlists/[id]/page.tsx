import Link from "next/link"
import { notFound } from "next/navigation"
import { Play } from "lucide-react"

import { getDb } from "@workspace/shared/db/client"
import { getPlaylist } from "@workspace/shared/db/playlist-list"
import { getText } from "@workspace/shared/i18n"
import { parseUuid } from "@workspace/shared/schemas/reviews"
import { Button } from "@workspace/ui/components/button"
import { Artwork } from "@/components/artwork"
import { SaveButton } from "@/components/save-button"
import { ShareButton } from "@/components/share-button"
import { getRequestLanguage } from "@/lib/language"
import { getSessionUser } from "@/lib/session"

import { SongList } from "./song-list"

export default async function PlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const playlistId = parseUuid((await params).id)
  const user = await getSessionUser()
  const playlist =
    playlistId === null
      ? null
      : await getPlaylist(getDb(), playlistId, user?.id)

  if (!playlist) {
    notFound()
  }

  const text = getText(await getRequestLanguage())

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <Artwork
          imageUrl={playlist.songs[0]?.imageUrl ?? null}
          className="w-full max-w-[230px] rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] break-words text-am-label sm:text-[56px]">
            {playlist.name}
          </h1>

          <p className="text-[14px] text-am-secondary-label">
            <Link
              href={`/user/${playlist.user.id}`}
              className="font-semibold text-am-label hover:underline"
            >
              {playlist.user.name}
            </Link>
            {" · "}
            {playlist.songCount === 1
              ? text.playlists.oneSong
              : text.playlists.songCount.replace(
                  "{count}",
                  String(playlist.songCount)
                )}
          </p>

          {playlist.description ? (
            <p className="max-w-xl text-[15px] leading-[1.55] wrap-anywhere whitespace-pre-line text-am-secondary-label">
              {playlist.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {/* Playing comes after the MVP. */}
            <Button
              type="button"
              className="h-12 w-fit gap-2 rounded-full bg-am-fill px-7 text-[16px] font-semibold text-am-cyan hover:bg-am-fill/70"
            >
              <Play
                className="size-[18px]"
                fill="currentColor"
                strokeWidth={0}
              />
              {text.song.play}
            </Button>

            {user?.id === playlist.user.id ? null : (
              <SaveButton
                key={playlist.id}
                playlistId={playlist.id}
                name={playlist.name}
                isSaved={playlist.isSaved}
                variant="page"
              />
            )}

            <ShareButton />
          </div>
        </div>
      </div>

      {playlist.songs.length === 0 ? (
        <p className="pt-10 text-[14px] text-am-secondary-label">
          {text.playlists.noSongs}
        </p>
      ) : (
        <SongList songs={playlist.songs} />
      )}
    </main>
  )
}
