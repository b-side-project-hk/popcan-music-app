"use client"

import { Share } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { useToast } from "@/components/feedback-provider"
import { useText } from "@/components/text-provider"

function ShareButton() {
  const text = useText().song
  const showToast = useToast()

  async function copyUrl() {
    await navigator.clipboard.writeText(window.location.href)
    showToast(text.urlCopied)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={text.share}
      onClick={copyUrl}
      className="size-12 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
    >
      <Share className="size-[18px]" strokeWidth={2} />
    </Button>
  )
}

export { ShareButton }
