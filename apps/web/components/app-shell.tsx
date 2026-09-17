"use client"

import { useState } from "react"

import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"

function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <>
      <Header onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)} />
      <div className="flex flex-1">
        <Sidebar collapsed={sidebarCollapsed} />
        {children}
      </div>
    </>
  )
}

export { AppShell }
