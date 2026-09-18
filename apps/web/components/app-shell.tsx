"use client"

import { createContext, useContext, useState } from "react"

import { Header } from "@/components/header"

const SidebarCollapsedContext = createContext(false)

function useSidebarCollapsed() {
  return useContext(SidebarCollapsedContext)
}

function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <SidebarCollapsedContext.Provider value={sidebarCollapsed}>
      <Header onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)} />
      <div className="flex flex-1">{children}</div>
    </SidebarCollapsedContext.Provider>
  )
}

export { AppShell, useSidebarCollapsed }
