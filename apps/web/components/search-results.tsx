import Link from "next/link"

import type { SearchResponse } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { MemberAvatar } from "@/components/member-avatar"
import { useText } from "@/components/text-provider"

const ROW_CLASS =
  "flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-accent hover:text-accent-foreground"
const TITLE_CLASS =
  "truncate text-[14px] leading-[18px] font-medium text-am-label"
const SUBTITLE_CLASS =
  "truncate text-[13px] leading-[17px] text-am-secondary-label"

function getYear(releaseDate: string) {
  return releaseDate.slice(0, 4)
}

function ResultSection({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="px-2 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-am-secondary-label uppercase">
        {label}
      </p>
      {children}
    </div>
  )
}

function SearchResults({
  query,
  results,
  onSelect,
}: {
  query: string
  results: SearchResponse | null
  onSelect: () => void
}) {
  const text = useText().search

  if (!results) {
    return (
      <div className="rounded-lg bg-popover p-4 text-center text-[13px] text-am-secondary-label shadow-md ring-1 ring-foreground/10">
        {text.failed}
      </div>
    )
  }

  const { songs, albums, artists, playlists } = results
  const hasResults =
    songs.length > 0 ||
    albums.length > 0 ||
    artists.length > 0 ||
    playlists.length > 0

  if (!hasResults) {
    return (
      <div className="rounded-lg bg-popover p-4 text-center text-[13px] text-am-secondary-label shadow-md ring-1 ring-foreground/10">
        {text.noResults.replace("{query}", query)}
      </div>
    )
  }

  return (
    <div className="max-h-[70vh] overflow-y-auto rounded-lg bg-popover p-2 shadow-md ring-1 ring-foreground/10">
      {songs.length > 0 && (
        <ResultSection label={text.filters.songs}>
          {songs.map((song) => (
            <Link
              key={song.id}
              href={`/song/${song.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <Artwork
                imageUrl={song.imageUrl}
                className="size-11 rounded-lg"
              />
              <div className="min-w-0">
                <p className={TITLE_CLASS}>{song.title}</p>
                <p className={SUBTITLE_CLASS}>{getYear(song.releaseDate)}</p>
                <p className={SUBTITLE_CLASS}>{song.artist}</p>
              </div>
            </Link>
          ))}
        </ResultSection>
      )}

      {albums.length > 0 && (
        <ResultSection label={text.filters.albums}>
          {albums.map((album) => (
            <Link
              key={album.id}
              href={`/album/${album.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <Artwork
                imageUrl={album.imageUrl}
                className="size-11 rounded-lg"
              />
              <div className="min-w-0">
                <p className={TITLE_CLASS}>{album.title}</p>
                <p className={SUBTITLE_CLASS}>{getYear(album.releaseDate)}</p>
                <p className={SUBTITLE_CLASS}>{album.artist}</p>
              </div>
            </Link>
          ))}
        </ResultSection>
      )}

      {artists.length > 0 && (
        <ResultSection label={text.filters.artists}>
          {artists.map((artist) => (
            <Link
              key={artist.id}
              href={`/artist/${artist.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <MemberAvatar
                name={artist.name}
                imageUrl={artist.imageUrl}
                className="size-11 text-[13px]"
              />
              <div className="min-w-0">
                <p className={TITLE_CLASS}>{artist.name}</p>
                <p className={SUBTITLE_CLASS}>{artist.roles.join(", ")}</p>
              </div>
            </Link>
          ))}
        </ResultSection>
      )}

      {playlists.length > 0 && (
        <ResultSection label={text.filters.playlists}>
          {playlists.map((playlist) => (
            <Link
              key={playlist.id}
              href={`/playlists/${playlist.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <Artwork imageUrl={null} className="size-11 rounded-lg" />
              <div className="min-w-0">
                <p className={TITLE_CLASS}>{playlist.name}</p>
                <p className={SUBTITLE_CLASS}>{text.playlist}</p>
              </div>
            </Link>
          ))}
        </ResultSection>
      )}
    </div>
  )
}

export { SearchResults }
