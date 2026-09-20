import type { Playlist } from "@workspace/shared/types"
import { PlaylistActions } from "@/components/playlist-actions"
import { PlaylistMeta } from "@/components/playlist-meta"

function PlaylistListRow({
  title,
  gradient,
  creator,
  songCount,
  showSaveButton,
}: Playlist & { showSaveButton?: boolean }) {
  return (
    <div className="flex items-center gap-3.5 rounded-[8px] px-2 py-3 transition-colors hover:bg-black/[0.045]">
      <div className="relative size-11 shrink-0">
        <div className="absolute inset-x-2.5 -top-[10px] h-[3px] rounded-t-full bg-black/[0.1]" aria-hidden="true" />
        <div className="absolute inset-x-1.5 -top-[5px] h-[3px] rounded-t-full bg-black/[0.22]" aria-hidden="true" />
        <div className="absolute inset-0 rounded-[8px]" style={{ backgroundImage: gradient }} aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] leading-[19px] font-semibold text-am-label">{title}</p>
        <PlaylistMeta creator={creator} songCount={songCount} />
      </div>

      <PlaylistActions title={title} showSaveButton={showSaveButton} />
    </div>
  )
}

export { PlaylistListRow }
