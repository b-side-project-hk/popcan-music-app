import { Plus } from "lucide-react"

import { BurstToggleButton } from "@/components/burst-toggle-button"
import { PlaylistArtwork } from "@/components/playlist-artwork"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"

function AddSongsToPlaylistDrawerContent({
  title,
  imageUrl,
}: {
  title: string
  imageUrl: string | null
}) {
  return (
    <SongPickerDrawerContent
      title={title}
      leading={<PlaylistArtwork imageUrl={imageUrl} />}
      songsOnly
      action={(song) => (
        <BurstToggleButton
          icon={<Plus />}
          activeLabel={`Remove ${song.title} from ${title}`}
          inactiveLabel={`Add ${song.title} to ${title}`}
          size="sm"
          variant="ghost"
          className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
        />
      )}
    />
  )
}

export { AddSongsToPlaylistDrawerContent }
