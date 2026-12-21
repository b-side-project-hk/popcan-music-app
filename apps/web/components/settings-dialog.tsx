"use client"

import { useEffect, useState } from "react"

import type { Me } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import {
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { SettingsForm } from "@/components/settings-form"
import type { SettingsTab } from "@/components/settings-tabs"
import { useText } from "@/components/text-provider"

// Mounted only while the popup is open, so each opening starts from the server.
function SettingsLoader({ initialTab }: { initialTab?: SettingsTab }) {
  const text = useText().settings
  const [me, setMe] = useState<Me>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/me")
        if (!response.ok) return setFailed(true)
        setMe(await response.json())
      } catch {
        setFailed(true)
      }
    }
    load()
  }, [])

  if (me) return <SettingsForm me={me} initialTab={initialTab} />

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <p role="status" className="text-[14px] text-am-secondary-label">
        {failed ? text.loadFailed : text.loading}
      </p>
      <DialogClose render={<Button type="button" variant="outline" />}>
        {text.close}
      </DialogClose>
    </div>
  )
}

function SettingsDialogContent({ initialTab }: { initialTab?: SettingsTab }) {
  const text = useText().settings

  return (
    <DialogContent className="h-[90dvh] max-h-[640px] w-[calc(100vw-2rem)] max-w-3xl overflow-hidden sm:h-[80dvh]">
      <div className="shrink-0 border-b border-black/[0.07] px-4 py-3 sm:px-8 sm:py-6">
        <DialogTitle>{text.title}</DialogTitle>
      </div>
      <SettingsLoader initialTab={initialTab} />
    </DialogContent>
  )
}

export { SettingsDialogContent }
