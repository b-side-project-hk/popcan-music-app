import { Bookmark, Plus } from "lucide-react"

import type { SongSummary } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { AddSongsToPlaylistDrawerContent } from "@/components/add-songs-to-playlist-drawer-content"
import { BurstToggleButton } from "@/components/burst-toggle-button"
import { PlaylistDetailsDrawerContent } from "@/components/playlist-details-drawer-content"

function PlaylistActions({
  title,
  imageUrl,
  description,
  songs,
  showSaveButton = true,
  showAddButton = false,
  canEdit = true,
}: {
  title: string
  imageUrl: string | null
  description: string
  songs: SongSummary[]
  showSaveButton?: boolean
  showAddButton?: boolean
  canEdit?: boolean
}) {
  return (
    <div className="flex items-center gap-2">
      {showSaveButton ? (
        <BurstToggleButton
          icon={<Bookmark />}
          activeLabel={`Remove ${title} from saved`}
          inactiveLabel={`Save ${title}`}
          size="sm"
          variant="outline"
          className="bg-white"
        />
      ) : null}
      {showAddButton ? (
        <Dialog>
          <DialogTrigger
            render={
              <Button
                type="button"
                aria-label={`Add songs to ${title}`}
                className="h-8 gap-1 rounded-full bg-am-label px-3 text-[13px] font-semibold text-white hover:bg-am-label/85"
              />
            }
          >
            <Plus className="size-3.5" strokeWidth={2.5} />
            Add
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
          View Details
        </DialogTrigger>
        <PlaylistDetailsDrawerContent
          title={title}
          imageUrl={imageUrl}
          description={description}
          songs={songs}
          canEdit={canEdit}
        />
      </Dialog>
    </div>
  )
}

export { PlaylistActions }
