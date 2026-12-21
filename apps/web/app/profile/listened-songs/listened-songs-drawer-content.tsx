import { ListenedButton } from "@/components/listened-button"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"
import { useText } from "@/components/text-provider"

function ListenedSongsDrawerContent() {
  const text = useText().media

  return (
    <SongPickerDrawerContent
      title={text.listenPanel}
      action={(item) => (
        <ListenedButton
          target={
            item.type === "song" ? { songId: item.id } : { albumId: item.id }
          }
          isListened={item.isListened}
          size="sm"
        />
      )}
    />
  )
}

export { ListenedSongsDrawerContent }
