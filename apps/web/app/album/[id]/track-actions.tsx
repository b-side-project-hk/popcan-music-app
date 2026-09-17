import { ListPlus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { AddToPlaylistMenu } from "@/components/add-to-playlist-menu"
import { FavoriteButton } from "@/components/favorite-button"

function AddToPlaylistButton({ trackTitle }: { trackTitle: string }) {
  return (
    <AddToPlaylistMenu
      align="end"
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Add "${trackTitle}" to a playlist`}
          className="size-9 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
        >
          <ListPlus className="size-[18px]" strokeWidth={2} />
        </Button>
      }
    />
  )
}

function TrackActions({ trackTitle }: { trackTitle: string }) {
  return (
    <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100">
      <FavoriteButton />
      <AddToPlaylistButton trackTitle={trackTitle} />
    </div>
  )
}

export { TrackActions }
