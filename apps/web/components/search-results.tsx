import Link from "next/link"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { ALBUMS, ARTISTS, PLAYLISTS, SONGS } from "@workspace/shared/mock-data"

import type { SearchFilter } from "./search-bar"

const ROW_CLASS =
  "flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-accent hover:text-accent-foreground"
const TITLE_CLASS =
  "truncate text-[14px] leading-[18px] font-medium text-am-label"
const SUBTITLE_CLASS =
  "truncate text-[13px] leading-[17px] text-am-secondary-label"

function getYear(releaseDate: string) {
  return releaseDate.split(" ").pop()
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
  filter,
  onSelect,
}: {
  query: string
  filter: SearchFilter
  onSelect: () => void
}) {
  const term = query.trim().toLowerCase()

  const songs =
    filter === "All" || filter === "Songs"
      ? SONGS.filter((song) => song.title.toLowerCase().includes(term)).slice(
          0,
          4
        )
      : []
  const albums =
    filter === "All" || filter === "Albums"
      ? ALBUMS.filter((album) =>
          album.title.toLowerCase().includes(term)
        ).slice(0, 4)
      : []
  const artists =
    filter === "All" || filter === "Artists"
      ? ARTISTS.filter((artist) =>
          artist.name.toLowerCase().includes(term)
        ).slice(0, 4)
      : []
  const playlists =
    filter === "All" || filter === "Playlists"
      ? PLAYLISTS.filter((playlist) =>
          playlist.title.toLowerCase().includes(term)
        ).slice(0, 4)
      : []

  const hasResults =
    songs.length > 0 ||
    albums.length > 0 ||
    artists.length > 0 ||
    playlists.length > 0

  if (!hasResults) {
    return (
      <div className="rounded-lg bg-popover p-4 text-center text-[13px] text-am-secondary-label shadow-md ring-1 ring-foreground/10">
        No results for &ldquo;{query.trim()}&rdquo;
      </div>
    )
  }

  return (
    <div className="max-h-[70vh] overflow-y-auto rounded-lg bg-popover p-2 shadow-md ring-1 ring-foreground/10">
      {songs.length > 0 && (
        <ResultSection label="Songs">
          {songs.map((song) => (
            <Link
              key={song.id}
              href={`/song/${song.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <div
                className="size-11 shrink-0 rounded-lg"
                style={{ backgroundImage: song.gradient }}
                aria-hidden="true"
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
        <ResultSection label="Albums">
          {albums.map((album) => (
            <Link
              key={album.id}
              href={`/album/${album.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <div
                className="size-11 shrink-0 rounded-lg"
                style={{ backgroundImage: album.gradient }}
                aria-hidden="true"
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
        <ResultSection label="Artists">
          {artists.map((artist) => (
            <Link
              key={artist.id}
              href={`/artist/${artist.id}`}
              onClick={onSelect}
              className={ROW_CLASS}
            >
              <Avatar className="size-11 shrink-0">
                <AvatarFallback
                  className="text-[13px] font-semibold text-white/90"
                  style={{ backgroundImage: artist.gradient }}
                >
                  {artist.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className={TITLE_CLASS}>{artist.name}</p>
                <p className={SUBTITLE_CLASS}>
                  {artist.roles.map((role) => role.role).join(", ")}
                </p>
              </div>
            </Link>
          ))}
        </ResultSection>
      )}

      {playlists.length > 0 && (
        <ResultSection label="Playlists">
          {playlists.map((playlist) => (
            <div key={playlist.id} className={ROW_CLASS}>
              <div
                className="size-11 shrink-0 rounded-lg"
                style={{ backgroundImage: playlist.gradient }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className={TITLE_CLASS}>{playlist.title}</p>
                <p className={SUBTITLE_CLASS}>Playlist</p>
              </div>
            </div>
          ))}
        </ResultSection>
      )}
    </div>
  )
}

export { SearchResults }
