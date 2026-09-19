import { Share } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

function ShareButton() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Share"
      className="size-12 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
    >
      <Share className="size-[18px]" strokeWidth={2} />
    </Button>
  )
}

export { ShareButton }
