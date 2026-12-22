import { X } from "lucide-react"

import { DialogClose, DialogContent } from "@workspace/ui/components/dialog"
import { useText } from "@/components/text-provider"

function AddDrawerContent() {
  const text = useText().media

  return (
    <DialogContent side="right">
      <DialogClose
        render={
          <button
            type="button"
            aria-label={text.close}
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full text-am-label transition-colors hover:bg-black/[0.045]"
          />
        }
      >
        <X className="size-[18px]" strokeWidth={1.9} />
      </DialogClose>
    </DialogContent>
  )
}

export { AddDrawerContent }
