import { Plus } from "lucide-react"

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
      icon={<Plus />}
      getToggleLabels={(song) => ({
        activeLabel: `Remove ${song.title} from ${title}`,
        inactiveLabel: `Add ${song.title} to ${title}`,
      })}
    />
  )
}

export { AddSongsToPlaylistDrawerContent }
