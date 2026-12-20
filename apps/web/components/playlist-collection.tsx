import type { Playlist } from "@workspace/shared/types"
import { PlaylistCard } from "@/components/playlist-card"
import { PlaylistListRow } from "@/components/playlist-list-row"
import type { ViewMode } from "@/components/playlist-view-toggle"

const PLAYLIST_SORT_OPTIONS = ["Popularity", "Newest", "Oldest"] as const
type PlaylistSortOption = (typeof PLAYLIST_SORT_OPTIONS)[number]

function PlaylistCollection({
  playlists,
  viewMode,
  showSaveButton = true,
  showAddButton = false,
  canEdit = true,
}: {
  playlists: Playlist[]
  viewMode: ViewMode
  showSaveButton?: boolean
  showAddButton?: boolean
  canEdit?: boolean
}) {
  if (viewMode === "list") {
    return (
      <ul className="flex flex-col">
        {playlists.map((playlist) => (
          <li
            key={playlist.id}
            className="border-b border-black/[0.06] last:border-0"
          >
            <PlaylistListRow
              {...playlist}
              showSaveButton={showSaveButton}
              showAddButton={showAddButton}
              canEdit={canEdit}
            />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-6">
      {playlists.map((playlist) => (
        <PlaylistCard
          key={playlist.id}
          {...playlist}
          showSaveButton={showSaveButton}
          showAddButton={showAddButton}
          canEdit={canEdit}
        />
      ))}
    </div>
  )
}

export { PlaylistCollection, PLAYLIST_SORT_OPTIONS }
export type { PlaylistSortOption }
