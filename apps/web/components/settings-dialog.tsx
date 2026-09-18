"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { DialogClose, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"

const TABS = ["Profile", "Security and Sign-in", "Privacy"] as const

function SettingsDialogContent() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Profile")

  return (
    <DialogContent className="h-[80vh] max-h-[640px] w-[90vw] max-w-3xl">
      <div className="border-b border-black/[0.07] px-8 py-6">
        <DialogTitle>Settings</DialogTitle>
      </div>

      <div className="flex min-h-0 flex-1">
        <nav className="w-[200px] shrink-0 border-r border-black/[0.07] px-4 py-5">
          <ul className="flex flex-col gap-0.5">
            {TABS.map((tab) => (
              <li key={tab}>
                <button
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[14px] font-medium transition-colors hover:bg-black/[0.045]",
                    activeTab === tab ? "bg-black/[0.055] text-am-label" : "text-am-label",
                  )}
                >
                  {tab}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 flex-1" />
      </div>

      <div className="flex justify-end gap-2 border-t border-black/[0.07] px-8 py-4">
        <DialogClose render={<Button type="button" variant="outline" />}>Close</DialogClose>
        <Button type="button" variant="secondary" disabled>
          Save
        </Button>
      </div>
    </DialogContent>
  )
}

export { SettingsDialogContent }
