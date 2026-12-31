"use client"

import { useEffect, useState } from "react"
import { useSelectedLayoutSegment } from "next/navigation"
import { X } from "lucide-react"

import type { Language } from "@workspace/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { useText } from "@/components/text-provider"

const DESKTOP_QUERY = "(min-width: 64rem)"

function AppShell({
  language,
  children,
}: {
  language: Language
  children: React.ReactNode
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const segment = useSelectedLayoutSegment()
  const { header, media } = useText()

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY)
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setSidebarOpen(false)
    }
    desktop.addEventListener("change", closeOnDesktop)
    return () => desktop.removeEventListener("change", closeOnDesktop)
  }, [])

  if (segment === "(onboarding)") return children

  const profile = segment === "profile"

  return (
    <Dialog open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <Header
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />
      <div className="flex min-w-0 flex-1">
        <aside
          className={`sticky top-[62px] hidden h-[calc(100svh-62px)] shrink-0 overflow-y-auto bg-white px-3 py-4 transition-[width] duration-200 lg:block ${sidebarCollapsed ? "w-[4.5rem]" : "w-48"}`}
        >
          <Sidebar
            language={language}
            profile={profile}
            collapsed={sidebarCollapsed}
          />
        </aside>
        {children}
      </div>
      <DialogContent side="left">
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 py-2">
          <DialogTitle className="text-[18px]">{header.navigation}</DialogTitle>
          <DialogClose
            render={
              <Button
                size="icon"
                variant="ghost"
                aria-label={media.close}
                className="size-10"
              />
            }
          >
            <X />
          </DialogClose>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          <Sidebar
            language={language}
            profile={profile}
            onNavigate={() => setSidebarOpen(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { AppShell }
