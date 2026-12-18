import { Headphones } from "lucide-react"

import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"

function ListenedSongsDrawerContent() {
  return (
    <SongPickerDrawerContent
      title="Mark a song / album as listened"
      icon={<Headphones />}
      fillOnActive={false}
      getToggleLabels={(song) => ({
        activeLabel: `Mark ${song.title} as unlistened`,
        inactiveLabel: `Mark ${song.title} as listened`,
      })}
    />
  )
}

export { ListenedSongsDrawerContent }
