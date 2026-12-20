"use client"

import { createContext, useContext, useState } from "react"
import { useSelectedLayoutSegment } from "next/navigation"

import { Header } from "@/components/header"

const SidebarCollapsedContext = createContext(false)

function useSidebarCollapsed() {
  return useContext(SidebarCollapsedContext)
}

function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const segment = useSelectedLayoutSegment()

  if (segment === "(onboarding)") return children

  return (
    <SidebarCollapsedContext.Provider value={sidebarCollapsed}>
      <Header
        onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />
      <div className="flex flex-1">{children}</div>
    </SidebarCollapsedContext.Provider>
  )
}

export { AppShell, useSidebarCollapsed }
