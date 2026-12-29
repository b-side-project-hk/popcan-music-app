import { ListPlus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { AddToPlaylistMenu } from "@/components/add-to-playlist-menu"
import { useText } from "@/components/text-provider"

function AddToListButton({ songIds }: { songIds: number[] }) {
  const text = useText().playlists
  return (
    <AddToPlaylistMenu
      songIds={songIds}
      trigger={
        <Button
          type="button"
          className="h-12 w-fit gap-2 rounded-full bg-am-charcoal px-6 text-[16px] font-semibold text-white hover:bg-am-charcoal/85"
        >
          <ListPlus className="size-[18px]" strokeWidth={2.2} />
          {text.addToList}
        </Button>
      }
    />
  )
}

export { AddToListButton }
