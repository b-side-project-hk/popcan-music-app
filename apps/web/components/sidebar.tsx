"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ListMusic, Music, Users } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { useSidebarCollapsed } from "@/components/app-shell"
import { useText } from "@/components/text-provider"

function Sidebar() {
  const pathname = usePathname()
  const collapsed = useSidebarCollapsed()
  const text = useText().sidebar
  const navItems = [
    { href: "/", label: text.home, icon: Home },
    { href: "/songs", label: text.songs, icon: Music },
    { href: "/playlists", label: text.playlists, icon: ListMusic },
    { href: "/social", label: text.social, icon: Users },
  ]

  return (
    <aside
      className={cn(
        "sticky top-[62px] hidden h-[calc(100svh-62px)] shrink-0 flex-col overflow-y-auto border-r border-transparent bg-white px-3 py-4 transition-[width] duration-200 ease-linear lg:flex",
        collapsed ? "w-[4.5rem]" : "w-48"
      )}
    >
      <ul className="flex flex-col gap-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href

          return (
            <li key={href}>
              <Link
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex h-9 items-center gap-3 overflow-hidden rounded-[8px] px-[15px] text-[14px] font-medium whitespace-nowrap transition-colors hover:bg-black/[0.045] active:bg-black/[0.06]",
                  isActive ? "bg-black/[0.055] text-am-red" : "text-am-label"
                )}
              >
                <Icon
                  className={cn(
                    "size-[18px] shrink-0",
                    !isActive && "text-[#4a4a4f]"
                  )}
                  strokeWidth={1.9}
                />
                {!collapsed && label}
              </Link>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

export { Sidebar }
