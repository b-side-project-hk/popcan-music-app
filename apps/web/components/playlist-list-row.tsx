import type { Playlist } from "@workspace/shared/types"
import { PlaylistActions } from "@/components/playlist-actions"
import { PlaylistArtwork } from "@/components/playlist-artwork"
import { PlaylistMeta } from "@/components/playlist-meta"

function PlaylistListRow({
  title,
  gradient,
  creator,
  songCount,
  description,
  songs,
  showSaveButton,
  showAddButton,
  canEdit,
}: Playlist & {
  showSaveButton?: boolean
  showAddButton?: boolean
  canEdit?: boolean
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-[8px] px-2 py-3 transition-colors hover:bg-black/[0.045]">
      <PlaylistArtwork gradient={gradient} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] leading-[19px] font-semibold text-am-label">
          {title}
        </p>
        <PlaylistMeta creator={creator} songCount={songCount} />
      </div>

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
  )
}

export { PlaylistListRow }
