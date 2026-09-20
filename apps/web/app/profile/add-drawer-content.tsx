import { X } from "lucide-react"

import { DialogClose, DialogContent } from "@workspace/ui/components/dialog"

function AddDrawerContent() {
  return (
    <DialogContent side="right">
      <DialogClose
        render={
          <button
            type="button"
            aria-label="Close"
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
