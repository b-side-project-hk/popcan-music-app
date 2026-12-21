import { Plus } from "lucide-react"

import type { SongSummary } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { AddSongsToPlaylistDrawerContent } from "@/components/add-songs-to-playlist-drawer-content"
import { PlaylistDetailsDrawerContent } from "@/components/playlist-details-drawer-content"
import { SaveButton } from "@/components/save-button"
import { useText } from "@/components/text-provider"

function PlaylistActions({
  playlistId,
  title,
  isSaved,
  onSavedChange,
  imageUrl,
  songs,
  showSaveButton = true,
  showAddButton = false,
  canEdit = true,
}: {
  playlistId: string
  title: string
  isSaved: boolean
  onSavedChange?: (playlistId: string, saved: boolean) => void
  imageUrl: string | null
  songs: SongSummary[]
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
        <Dialog>
          <DialogTrigger
            render={
              <Button
                type="button"
                aria-label={text.addSongsTo.replace("{title}", title)}
                className="h-8 gap-1 rounded-full bg-am-label px-3 text-[13px] font-semibold text-white hover:bg-am-label/85"
              />
            }
          >
            <Plus className="size-3.5" strokeWidth={2.5} />
            {media.add}
          </DialogTrigger>
          <AddSongsToPlaylistDrawerContent title={title} imageUrl={imageUrl} />
        </Dialog>
      ) : null}
      <Dialog>
        <DialogTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-full bg-white px-3 text-[13px] font-semibold text-am-label"
            />
          }
        >
          {text.viewDetails}
        </DialogTrigger>
        <PlaylistDetailsDrawerContent
          playlistId={playlistId}
          title={title}
          imageUrl={imageUrl}
          songs={songs}
          canEdit={canEdit}
        />
      </Dialog>
    </div>
  )
}

export { PlaylistActions }
