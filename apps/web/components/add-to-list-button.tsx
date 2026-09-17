import { ListPlus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { AddToPlaylistMenu } from "@/components/add-to-playlist-menu"

function AddToListButton() {
  return (
    <AddToPlaylistMenu
      trigger={
        <Button
          type="button"
          className="h-12 w-fit gap-2 rounded-full bg-am-label px-6 text-[16px] font-semibold text-white hover:bg-am-label/85"
        >
          <ListPlus className="size-[18px]" strokeWidth={2.2} />
          Add to list
        </Button>
      }
    />
  )
}

export { AddToListButton }
