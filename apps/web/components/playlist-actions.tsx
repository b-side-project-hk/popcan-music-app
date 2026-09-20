import { Bookmark } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { BurstToggleButton } from "@/components/burst-toggle-button"

function PlaylistActions({ title, showSaveButton = true }: { title: string; showSaveButton?: boolean }) {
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
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 rounded-full bg-white px-3 text-[13px] font-semibold text-am-label"
      >
        View Details
      </Button>
    </div>
  )
}

export { PlaylistActions }
