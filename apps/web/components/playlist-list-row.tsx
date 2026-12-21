import Link from "next/link"

import type { ListedPlaylist } from "@workspace/shared/types"
import { PlaylistActions } from "@/components/playlist-actions"
import { PlaylistArtwork } from "@/components/playlist-artwork"
import { PlaylistMeta } from "@/components/playlist-meta"

function PlaylistListRow({
  id,
  name,
  user,
  songCount,
  description,
  songs,
  isSaved,
  showSaveButton,
  showAddButton,
  canEdit,
  onSavedChange,
}: ListedPlaylist & {
  showSaveButton?: boolean
  showAddButton?: boolean
  canEdit?: boolean
  onSavedChange?: (playlistId: string, saved: boolean) => void
}) {
  const imageUrl = songs[0]?.imageUrl ?? null

  return (
    <div className="flex items-center gap-3.5 rounded-[8px] px-2 py-3 transition-colors hover:bg-black/[0.045]">
      <Link
        href={`/playlists/${id}`}
        className="flex min-w-0 flex-1 items-center gap-3.5"
      >
        <PlaylistArtwork imageUrl={imageUrl} />

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] leading-[19px] font-semibold text-am-label">
            {name}
          </p>
          <PlaylistMeta creator={user.name} songCount={songCount} />
        </div>
      </Link>

      <PlaylistActions
        playlistId={id}
        title={name}
        isSaved={isSaved}
        onSavedChange={onSavedChange}
        imageUrl={imageUrl}
        description={description}
        songs={songs}
        showSaveButton={showSaveButton}
        showAddButton={showAddButton}
        canEdit={canEdit}
      />
    </div>
  )
}

export { PlaylistListRow }
