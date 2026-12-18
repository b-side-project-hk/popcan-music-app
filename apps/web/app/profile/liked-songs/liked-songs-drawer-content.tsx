import { Heart } from "lucide-react"

import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"

function LikedSongsDrawerContent() {
  return (
    <SongPickerDrawerContent
      title="Like a song / album"
      icon={<Heart />}
      fillOnActive
      getToggleLabels={(song) => ({
        activeLabel: `Remove ${song.title} from Liked Songs`,
        inactiveLabel: `Add ${song.title} to Liked Songs`,
      })}
    />
  )
}

export { LikedSongsDrawerContent }
