import { Plus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { AddSongsToPlaylistDialog } from "@/components/add-songs-to-playlist-dialog"
import { PlaylistDetailsDrawerContent } from "@/components/playlist-details-drawer-content"
import { SaveButton } from "@/components/save-button"
import { useText } from "@/components/text-provider"

function PlaylistActions({
  playlistId,
  title,
  isSaved,
  onSavedChange,
  imageUrl,
  showSaveButton = true,
  showAddButton = false,
  canEdit = false,
}: {
  playlistId: string
  title: string
  isSaved: boolean
  onSavedChange?: (playlistId: string, saved: boolean) => void
  imageUrl: string | null
  showSaveButton?: boolean
  showAddButton?: boolean
  canEdit?: boolean
}) {
  const { playlists: text, media } = useText()

  return (
    <div className="flex items-center gap-2">
      {showSaveButton ? (
        <SaveButton
          playlistId={playlistId}
          name={title}
          isSaved={isSaved}
          variant="card"
          onChange={(saved) => onSavedChange?.(playlistId, saved)}
        />
      ) : null}
      {showAddButton ? (
        <AddSongsToPlaylistDialog
          playlistId={playlistId}
          title={title}
          imageUrl={imageUrl}
          trigger={
            <Button
              type="button"
              aria-label={text.addSongsTo.replace("{title}", title)}
              className="h-8 gap-1 rounded-full bg-am-gray px-3 text-[13px] font-semibold text-white hover:bg-[color-mix(in_oklch,var(--am-gray),black_10%)]"
            >
              <Plus className="size-3.5" strokeWidth={2.5} />
              {media.add}
            </Button>
          }
        />
      ) : null}
      <PlaylistDetailsDrawerContent
        playlistId={playlistId}
        title={title}
        imageUrl={imageUrl}
        canEdit={canEdit}
      />
    </div>
  )
}

export { PlaylistActions }
