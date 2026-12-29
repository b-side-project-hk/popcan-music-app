import Link from "next/link"

import type { RecentSearchTarget } from "@workspace/shared/schemas/recent-searches"
import type { SearchType } from "@workspace/shared/schemas/search"
import type { SearchResponse } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { MemberAvatar } from "@/components/member-avatar"
import { RollingTitle } from "@/components/rolling-title"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"

const ROW_CLASS =
  "group/title flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-accent hover:text-accent-foreground"
const TITLE_CLASS = "text-[14px] leading-[18px] font-medium text-am-label"
const SUBTITLE_CLASS =
  "truncate text-[13px] leading-[17px] text-am-secondary-label"

function getYear(releaseDate: string) {
  return releaseDate.slice(0, 4)
}

// Nothing waits for this. A failed save only leaves the list as it was.
function saveOpened(target: RecentSearchTarget) {
  fetch("/api/me/recent-searches", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(target),
    keepalive: true,
  }).catch(() => {})
}

// The rows of one group of search results.
function SearchRows({
  type,
  results,
  onSelect,
}: {
  type: SearchType
  results: SearchResponse
  onSelect?: () => void
}) {
  const { search: text, artist: artistText } = useText()
  const user = useUser()

  function open(target: RecentSearchTarget) {
    if (user) saveOpened(target)
    onSelect?.()
  }

  if (type === "songs" || type === "albums") {
    return results[type].map((item) => (
      <Link
        key={item.id}
        href={type === "songs" ? `/song/${item.id}` : `/album/${item.id}`}
        onClick={() =>
          open(type === "songs" ? { songId: item.id } : { albumId: item.id })
        }
        className={ROW_CLASS}
      >
        <Artwork imageUrl={item.imageUrl} className="size-11 rounded-lg" />
        <div className="min-w-0 flex-1">
          <RollingTitle className={TITLE_CLASS}>{item.title}</RollingTitle>
          <p className={SUBTITLE_CLASS}>{getYear(item.releaseDate)}</p>
          <p className={SUBTITLE_CLASS}>{item.artist}</p>
        </div>
      </Link>
    ))
  }

  if (type === "artists") {
    return results.artists.map((artist) => (
      <Link
        key={artist.id}
        href={`/artist/${artist.id}`}
        onClick={() => open({ artistId: artist.id })}
        className={ROW_CLASS}
      >
        <MemberAvatar
          name={artist.name}
          imageUrl={artist.imageUrl}
          className="size-11 text-[17px]"
        />
        <div className="min-w-0 flex-1">
          <RollingTitle className={TITLE_CLASS}>{artist.name}</RollingTitle>
          <p className={SUBTITLE_CLASS}>
            {artist.roles
              .map(
                (role) =>
                  artistText.roles[role as keyof typeof artistText.roles]
              )
              .join(", ")}
          </p>
        </div>
      </Link>
    ))
  }

  return results.playlists.map((playlist) => (
    <Link
      key={playlist.id}
      href={`/playlists/${playlist.id}`}
      onClick={() => open({ playlistId: playlist.id })}
      className={ROW_CLASS}
    >
      <Artwork imageUrl={null} className="size-11 rounded-lg" />
      <div className="min-w-0 flex-1">
        <RollingTitle className={TITLE_CLASS}>{playlist.name}</RollingTitle>
        <p className={SUBTITLE_CLASS}>{text.playlist}</p>
      </div>
    </Link>
  ))
}

export { saveOpened, SearchRows }
