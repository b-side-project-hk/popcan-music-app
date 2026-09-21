import { Button } from "@workspace/ui/components/button"
import { SongPickerDrawerContent } from "@/components/song-picker-drawer-content"

function SelectSongDrawerContent() {
  return (
    <SongPickerDrawerContent
      title="Select a song / album"
      footer={
        <Button
          type="button"
          className="h-10 w-fit rounded-full bg-am-red px-6 text-[14px] font-semibold text-white hover:bg-am-red/90"
        >
          Next
        </Button>
      }
    />
  )
}

export { SelectSongDrawerContent }
