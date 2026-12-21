import { FavoriteButton } from "@/components/favorite-button"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"
import { useText } from "@/components/text-provider"

function LikedSongsDrawerContent() {
  const text = useText().media

  return (
    <SongPickerDrawerContent
      title={text.likePanel}
      action={(item) => (
        <FavoriteButton
          target={
            item.type === "song" ? { songId: item.id } : { albumId: item.id }
          }
          isLiked={item.isLiked}
          size="sm"
        />
      )}
    />
  )
}

export { LikedSongsDrawerContent }
