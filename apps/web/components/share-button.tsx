"use client"

import { useState } from "react"
import { Share } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { useText } from "@/components/text-provider"

const COPIED_MESSAGE_MS = 2000

function ShareButton() {
  const text = useText().song
  const [copied, setCopied] = useState(false)

  async function copyUrl() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), COPIED_MESSAGE_MS)
  }

  return (
    <>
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
      {copied ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-foreground px-4 py-2.5 text-[13px] font-medium text-background shadow-lg"
        >
          {text.urlCopied}
        </div>
      ) : null}
    </>
  )
}

export { ShareButton }
